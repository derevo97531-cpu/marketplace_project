from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user

from api.products.dependencies import get_product_by_id
from api.products import crud
from api.products.schemes import CreateProduct, UpdateProduct, GetProduct
from core.db_helper import db_helper
from core.models import Products

router = APIRouter(prefix="/products")


@router.get("/", response_model=list[GetProduct])
async def get_products(session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_products(session)


@router.get("/{id}/", response_model=GetProduct)
async def get_product(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_product(id, session)


@router.post("/admin/", response_model=GetProduct)
async def create_product(data: CreateProduct, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.create_product(data, session)


@router.patch("/admin/{id}/", response_model=GetProduct)
async def update_product(
        data: UpdateProduct,
        product: Products = Depends(get_product_by_id),
        session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.update_product(
        product=product,
        data=data,
        session=session)


@router.delete("/admin/{id}/")
async def delete_product(product: Products = Depends(get_product_by_id),
                         session: AsyncSession = Depends(db_helper.session_dependency)):
    await crud.delete_product(product, session)
