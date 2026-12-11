from django.contrib import admin
from .models import Product, Material, ProductMaterial, Warehouse


class ProductMaterialInline(admin.TabularInline):
    model = ProductMaterial
    extra = 1
    fields = ('material', 'quantity')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display  = ('product_code', 'product_name')
    search_fields = ('product_code', 'product_name')
    ordering      = ('product_code',)
    inlines       = [ProductMaterialInline]


@admin.register(Material)
class MaterialAdmin(admin.ModelAdmin):
    list_display  = ('id', 'material_name')
    search_fields = ('material_name',)
    ordering      = ('material_name',)


@admin.register(ProductMaterial)
class ProductMaterialAdmin(admin.ModelAdmin):
    list_display  = ('product', 'material', 'quantity')
    list_filter   = ('product', 'material')
    search_fields = ('product__product_name', 'product__product_code', 'material__material_name')
    ordering      = ('product', 'material')


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display  = ('id', 'material', 'remainder', 'price')
    list_filter   = ('material',)
    search_fields = ('material__material_name',)
    ordering      = ('id',)
