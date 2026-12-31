using Core.DTOs.Products;
using Core.Interfaces.Service;
using Microsoft.AspNetCore.Mvc;
using Core.Exceptions;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(IProductService productService) : ControllerBase
{
    // GET: api/products
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetAll([FromQuery] string? search)
    {
        var products = await productService.GetAllAsync(search);
        return Ok(products);
    }

    // GET: api/products/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> GetById(int id)
    {
        var product = await productService.GetByIdAsync(id);
        return product is null ? NotFound() : Ok(product);
    }

    // POST: api/products
    [HttpPost]
    public async Task<ActionResult<int>> Create(CreateProductDto dto)
    {
        try
        {
            var result = await productService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = result }, result);
        }
        catch (CategoryNotFoundException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }

    }

    // PUT: api/products/5
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductDto>> Update(int id, UpdateProductDto dto)
    {
        try
        {
            var product = await productService.UpdateAsync(id, dto);
            return product is null ? NotFound() : Ok(product);
        }
        catch (CategoryNotFoundException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }

    }

    // DELETE: api/products/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await productService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
