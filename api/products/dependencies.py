from typing import Annotated
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from core.db_helper import db_helper
from api.products.crud import get_product

async def get_product_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    product = await get_product(id=id, session=session)

    if product:
        return product

    raise HTTPException(400, "Продукт не был найден")

