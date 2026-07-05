import redis.asyncio as redis # импорт асинхронного клиента для работы с Redis
from .config import config


redis_client = redis.from_url( # здесь создаётся объект подключения к Redis на основе url переданного в config.REDIS_URL
    config.REDIS_URL,
    decode_responses=True # Redis хранит данные в виде байтов, параметр на этой строке со значением True делает так, что при извлечении данных из Redis, клиент автоматически преобразуется байты в строки, но в Redis данные всё также хранятся в виде байтов, этот параметр влияет на то как я их получаю
)
