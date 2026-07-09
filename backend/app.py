from __future__ import annotations

import os
import uuid
import logging
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer, String, Text, func, select, update
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, create_async_engine
from sqlalchemy.orm import declarative_base, relationship, sessionmaker

DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite+aiosqlite:///./dev.db')

logger = logging.getLogger('plannit.api')
logging.basicConfig(level=logging.INFO)

engine: AsyncEngine = create_async_engine(DATABASE_URL, echo=False, future=True)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

Base = declarative_base()


class Event(Base):
    __tablename__ = 'events'
    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    venue = Column(String, nullable=True)
    date = Column(DateTime, nullable=True)
    status = Column(String, default='Scheduled')
    metadata = Column(JSON, default={})


class Attendee(Base):
    __tablename__ = 'attendees'
    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)


class Booking(Base):
    __tablename__ = 'bookings'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    attendee_id = Column(String, ForeignKey('attendees.id'), nullable=False)
    event_id = Column(String, ForeignKey('events.id'), nullable=False)
    amount_cents = Column(Integer, nullable=False, default=0)
    currency = Column(String(8), default='KES')
    status = Column(String(32), default='Pending')  # Pending | Confirmed | Failed | Refunded
    checkout_request_id = Column(String, nullable=True, index=True)
    receipt_number = Column(String, nullable=True)
    payment_method = Column(String(32), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    attendee = relationship('Attendee')
    event = relationship('Event')


class LedgerEntry(Base):
    __tablename__ = 'ledger_entries'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id = Column(String, ForeignKey('bookings.id'), nullable=True)
    event_id = Column(String, ForeignKey('events.id'), nullable=True)
    type = Column(String(32))  # payment | refund | fee | reversal
    amount_cents = Column(Integer, nullable=False)
    metadata = Column(JSON, default={})
    created_at = Column(DateTime, server_default=func.now())


def get_session() -> AsyncSession:
    return AsyncSessionLocal()


app = FastAPI(title='PlannitKenya Backend Mock')


class MpesaCallbackModel(BaseModel):
    # Accept arbitrary content but provide some typed fields for convenience
    Body: Optional[Dict[str, Any]] = None
    ResultCode: Optional[int] = None
    MerchantRequestID: Optional[str] = None
    CheckoutRequestID: Optional[str] = None
    CallbackMetadata: Optional[Dict[str, Any]] = None


async def dispatch_qr_ticket(booking_id: str) -> None:
    # Placeholder: integrate with email/notification system
    logger.info('Dispatching QR ticket for booking %s', booking_id)


async def queue_payout(attendee: Attendee, amount_cents: int, method: str = 'mpesa') -> None:
    # Placeholder: call M-Pesa B2C or card reversal APIs
    logger.info('Queueing payout to %s (%s) amount_cents=%d via %s', attendee.id, attendee.phone, amount_cents, method)


async def send_notification(attendee: Attendee, subject: str, message: str) -> None:
    # Placeholder for email/SMS notifications
    logger.info('Notify attendee %s <%s>: %s', attendee.id, attendee.email, subject)


def extract_mpesa_receipt(payload: Dict[str, Any]) -> Optional[str]:
    # robust extraction from typical Safaricom callback shapes
    if not payload:
        return None
    # Try common spots
    # 1. Body -> stkCallback -> CallbackMetadata -> Item with Name 'MpesaReceiptNumber'
    body = payload.get('Body') if isinstance(payload, dict) else None
    if body and isinstance(body, dict):
        stk = body.get('stkCallback') or body.get('STKCallback')
        if stk and isinstance(stk, dict):
            # direct
            meta = stk.get('CallbackMetadata') or stk.get('callbackMetadata')
            if meta and isinstance(meta, dict):
                items = meta.get('Item') or meta.get('items') or meta.get('Items')
                if isinstance(items, list):
                    for it in items:
                        if (it.get('Name') == 'MpesaReceiptNumber') or (it.get('name') == 'MpesaReceiptNumber'):
                            return it.get('Value')
        # fallback: Body.ResultCode etc.
    # 2. Top-level keys
    for k in ('MpesaReceiptNumber', 'ReceiptNumber', 'Receipt'):
        if k in payload:
            return payload.get(k)
    return None


@app.post('/api/v1/payments/mpesa-callback')
async def mpesa_callback(request: Request, background_tasks: BackgroundTasks, session: AsyncSession = Depends(get_session)):
    payload = await request.json()
    logger.info('Received M-Pesa callback: %s', payload)

    # attempt to locate the booking using checkout ids
    checkout_id = None
    merchant_request_id = None
    result_code = None
    try:
        body = payload.get('Body') if isinstance(payload, dict) else None
        if body:
            stk = body.get('stkCallback') or body.get('STKCallback')
            if stk and isinstance(stk, dict):
                checkout_id = stk.get('CheckoutRequestID') or stk.get('checkoutRequestID')
                merchant_request_id = stk.get('MerchantRequestID') or stk.get('merchantRequestID')
                result_code = stk.get('ResultCode')
        # top-level fallbacks
        checkout_id = checkout_id or payload.get('CheckoutRequestID') or payload.get('checkoutRequestID')
        merchant_request_id = merchant_request_id or payload.get('MerchantRequestID')
        result_code = result_code if result_code is not None else payload.get('ResultCode')
    except Exception:
        logger.exception('Error parsing mpesa payload')

    # find booking
    booking = None
    async with session.begin():
        if checkout_id:
            q = select(Booking).where(Booking.checkout_request_id == str(checkout_id))
            res = await session.execute(q)
            booking = res.scalars().first()
        if not booking and merchant_request_id:
            q = select(Booking).where(Booking.checkout_request_id == str(merchant_request_id))
            res = await session.execute(q)
            booking = res.scalars().first()

    if not booking:
        # nothing we can reconcile
        logger.warning('No booking found for checkout_id=%s merchant_request_id=%s', checkout_id, merchant_request_id)
        return {'status': 'ignored', 'reason': 'no matching booking'}

    # parse receipt
    receipt = extract_mpesa_receipt(payload)

    # Reconcile inside a transaction
    async with session.begin():
        # re-fetch with FOR UPDATE semantics is DB-specific; keep it simple
        if result_code == 0:
            booking.status = 'Confirmed'
            if receipt:
                booking.receipt_number = receipt
            booking.updated_at = datetime.utcnow()
            session.add(LedgerEntry(id=str(uuid.uuid4()), booking_id=booking.id, event_id=booking.event_id, type='payment', amount_cents=booking.amount_cents, metadata={'receipt': receipt, 'mpesa_payload': payload}))
            logger.info('Booking %s confirmed, receipt=%s', booking.id, receipt)
            # trigger background dispatch of ticket
            background_tasks.add_task(dispatch_qr_ticket, booking.id)
        else:
            booking.status = 'Failed'
            booking.updated_at = datetime.utcnow()
            session.add(LedgerEntry(id=str(uuid.uuid4()), booking_id=booking.id, event_id=booking.event_id, type='failed_payment', amount_cents=booking.amount_cents, metadata={'mpesa_payload': payload}))
            logger.info('Booking %s marked failed (ResultCode=%s)', booking.id, result_code)

    return {'status': 'ok'}


@app.post('/api/v1/bookings/initiate')
async def initiate_booking(payload: Dict[str, Any], session: AsyncSession = Depends(get_session)) -> Dict[str, Any]:
    """
    Frontend should call this when checkout is initiated. This saves a Pending booking record.
    Expected payload: { attendee: {id,name,email,phone}, event_id, amount_cents, checkout_request_id }
    """
    attendee = payload.get('attendee')
    event_id = payload.get('event_id')
    amount_cents = int(payload.get('amount_cents', 0))
    checkout_request_id = payload.get('checkout_request_id')

    if not attendee or not event_id:
        raise HTTPException(status_code=400, detail='attendee and event_id required')

    attendee_obj = Attendee(id=str(attendee.get('id') or str(uuid.uuid4())), name=attendee.get('name') or 'Unknown', email=attendee.get('email'), phone=attendee.get('phone'))

    booking = Booking(id=str(uuid.uuid4()), attendee_id=attendee_obj.id, event_id=event_id, amount_cents=amount_cents, status='Pending', checkout_request_id=str(checkout_request_id))

    async with session.begin():
        # upsert attendee
        session.merge(attendee_obj)
        session.add(booking)
        session.add(LedgerEntry(id=str(uuid.uuid4()), booking_id=booking.id, event_id=event_id, type='pending', amount_cents=amount_cents, metadata={'checkout_request_id': checkout_request_id}))

    return {'booking_id': booking.id, 'status': 'pending'}


async def trigger_event_cancellation(event_id: str, session: AsyncSession, background_tasks: Optional[BackgroundTasks] = None) -> Dict[str, Any]:
    """Administrative: cancel event, refund confirmed bookings, log ledger entries, queue payouts."""
    background_tasks = background_tasks
    async with session.begin():
        # lock event
        q = select(Event).where(Event.id == event_id)
        res = await session.execute(q)
        event = res.scalars().first()
        if not event:
            raise HTTPException(status_code=404, detail='Event not found')

        # fetch confirmed bookings
        q2 = select(Booking).where(Booking.event_id == event_id, Booking.status == 'Confirmed')
        res2 = await session.execute(q2)
        bookings: List[Booking] = res2.scalars().all()

        for b in bookings:
            # compute refund and platform reversal fee (5%)
            amount = int(b.amount_cents)
            platform_fee = int(round(amount * 0.05))
            refund_amount = max(0, amount - platform_fee)

            # ledger: reversal fee
            session.add(LedgerEntry(id=str(uuid.uuid4()), booking_id=b.id, event_id=event_id, type='reversal_fee', amount_cents=platform_fee, metadata={'note': 'Platform reversal fee on cancellation'}))

            # ledger: refund
            session.add(LedgerEntry(id=str(uuid.uuid4()), booking_id=b.id, event_id=event_id, type='refund', amount_cents=refund_amount, metadata={'original_amount': amount}))

            # mark booking refunded
            b.status = 'Refunded'
            b.updated_at = datetime.utcnow()

            # queue payout back to attendee
            try:
                attendee = b.attendee
                if attendee:
                    # queue in background
                    if background_tasks:
                        background_tasks.add_task(queue_payout, attendee, refund_amount, b.payment_method or 'mpesa')
                    else:
                        # best-effort immediate call
                        await queue_payout(attendee, refund_amount, b.payment_method or 'mpesa')
            except Exception:
                logger.exception('Failed to queue payout for booking %s', b.id)

        # set event cancelled
        event.status = 'Cancelled'
        session.add(event)

    return {'status': 'cancelled', 'refunded_bookings': len(bookings)}


async def update_event_details(event_id: str, session: AsyncSession, new_venue: Optional[str] = None, new_date: Optional[datetime] = None, background_tasks: Optional[BackgroundTasks] = None) -> Dict[str, Any]:
    """Update event and notify attendees of changes. Tickets reference Event record so they will reflect changes when fetched."""
    async with session.begin():
        q = select(Event).where(Event.id == event_id)
        res = await session.execute(q)
        event = res.scalars().first()
        if not event:
            raise HTTPException(status_code=404, detail='Event not found')

        changes = {}
        if new_venue and new_venue != event.venue:
            event.venue = new_venue
            changes['venue'] = new_venue
        if new_date and new_date != event.date:
            event.date = new_date
            changes['date'] = new_date.isoformat()

        if not changes:
            return {'status': 'nochange'}

        session.add(event)

        # notify attendees with active bookings (Confirmed)
        q2 = select(Booking).where(Booking.event_id == event_id, Booking.status.in_(['Confirmed', 'Pending']))
        res2 = await session.execute(q2)
        bookings = res2.scalars().all()

        for b in bookings:
            try:
                attendee = b.attendee
                if attendee:
                    subject = f'Important update for {event.title}'
                    message = f'Event details updated: {changes}. Your ticket will reflect updated information.'
                    if background_tasks:
                        background_tasks.add_task(send_notification, attendee, subject, message)
                    else:
                        await send_notification(attendee, subject, message)
            except Exception:
                logger.exception('Failed to notify attendee for booking %s', b.id)

    return {'status': 'updated', 'changes': changes, 'notified': len(bookings)}


@app.post('/admin/events/{event_id}/cancel')
async def admin_cancel_event(event_id: str, background_tasks: BackgroundTasks, session: AsyncSession = Depends(get_session)):
    result = await trigger_event_cancellation(event_id, session, background_tasks)
    return result


@app.post('/admin/events/{event_id}/update')
async def admin_update_event(event_id: str, payload: Dict[str, Any], background_tasks: BackgroundTasks, session: AsyncSession = Depends(get_session)):
    new_venue = payload.get('new_venue')
    new_date_raw = payload.get('new_date')
    new_date = None
    if new_date_raw:
        new_date = datetime.fromisoformat(new_date_raw)
    result = await update_event_details(event_id, session, new_venue=new_venue, new_date=new_date, background_tasks=background_tasks)
    return result


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


if __name__ == '__main__':
    import asyncio
    asyncio.run(init_db())
