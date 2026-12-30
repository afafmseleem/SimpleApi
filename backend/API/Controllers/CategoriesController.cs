using Core.DTOs.Categories;
using Core.Interfaces.Service;
using Microsoft.AspNetCore.Mvc;
using Core.Exceptions;
using Core.DTOs.Products;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(ICategoryService categoryService, IProductService productService) : ControllerBase
{
    // GET: api/categories
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CategoryDto>>> GetAll()
    {
        return Ok(await categoryService.GetAllAsync());
    }

    // GET: api/categories/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<CategoryDto>> GetById(int id)
    {
        var category = await categoryService.GetByIdAsync(id);
        return category is null ? NotFound() : Ok(category);
    }

    // POST: api/categories
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create(CreateCategoryDto dto)
    {
        var category = await categoryService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
    }

    // PUT: api/categories/5
    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryDto>> Update(int id, UpdateCategoryDto dto)
    {
        var category = await categoryService.UpdateAsync(id, dto);
        return category is null ? NotFound() : Ok(category);
    }

    // DELETE: api/categories/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await categoryService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
    [HttpGet("{categoryId:int}/products")]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetByCategoryId(int categoryId)
    {

        try
        {
            var products = await productService.GetByCategoryIdAsync(categoryId);
            return Ok(products);
        }
        catch (CategoryNotFoundException ex)
        {
            return NotFound(new
            {
                message = ex.Message
            });
        }
    }
}
