import random
from datetime import timedelta

import httpx
from core.config import config
from core.redis import redis_client
from fastapi import HTTPException


def generate_otp():
    """Генератор одноразового кода"""
    return f"{random.randint(100000, 999999)}" # в randint указывается диапазон в котором могут генерироваться числа, в данном случае это 6-ти значные числа от 100000 до 999999


async def send_verification_code(phone_number: str, code: str) -> dict:
    """Отправка SMS через Android-шлюз"""

    payload = {"phone": phone_number,
               "message": f"Ваш код подтверждения {code}"}


    async with httpx.AsyncClient() as client:
        try:
            print(f"Номер: {phone_number}, код: {code}")
            response = await client.post(
                config.SMS_GATE_URL,
                json=payload,
                timeout=10.0
            )
            if response.status_code != 200:
                raise HTTPException(status_code=500,
                                    detail=f"Ошибка SMS-шлюза {response.text}")

        except httpx.ConnectError:
            raise HTTPException(
                status_code=503,
                detail="SMS-шлюз недоступен"
            )

async def request_otp(phone: str):

    code = generate_otp()

    await redis_client.setex( # setex (set expire установить с истечением) эта функция для сохранения данных в Redis с автоматическим удалением через заданное время
        f"otp:{phone}", # это ключ, т.е. вся запись типа "otp:+79155373667" является одним ключом
        timedelta(minutes=3), # это указание времени, через которое ключ автоматически удалится из Redis
        code # это код для верификации пользователя, который здесь является значением ключа
    )

    await send_verification_code(phone, code)


async def verify_otp(phone: str, code: str):

    stored_code = await redis_client.get(f"otp:{phone}") # здесь извлекается значение ключа, и в переменной stored_code хранится только значение

    if not stored_code:
        raise HTTPException(400, "Код истёк или не найден")

    if stored_code != code:
        raise HTTPException(400, "Неверный код")

    await redis_client.delete(f"otp:{phone}") # удаление ключа и всего его содержимого

    return True
