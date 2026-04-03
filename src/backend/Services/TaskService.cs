using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using TodoBackend.Data;
using TodoBackend.Dtos;
using TodoBackend.Models;

namespace TodoBackend.Services;

public class TaskService : ITaskService
{
    private readonly AppDbContext _db;
    private readonly ILogger<TaskService> _logger;
    public TaskService(AppDbContext db, ILogger<TaskService> logger)
    {
        _db = db;
        _logger = logger;
    }

    private static TaskItemDto ToDto(TaskItem t) =>
        new(t.Id, t.Title, t.IsComplete, t.CreatedAt, t.DueBy);

    public async Task<List<TaskItemDto>> GetAllAsync()
    {
        try
        {
            var items = await _db.Tasks.OrderByDescending(t => t.CreatedAt).ToListAsync();
            return items.Select(ToDto).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "GetAllAsync failed");
            throw;
        }
    }

    public async Task<TaskItemDto?> GetAsync(int id)
    {
        try
        {
            var item = await _db.Tasks.FindAsync(id);
            return item is null ? null : ToDto(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "GetAsync failed for id {Id}", id);
            throw;
        }
    }

    public async Task<TaskItemDto> CreateAsync(CreateTaskDto dto)
    {
        try
        {
            var duplicate = await _db.Tasks
                .AnyAsync(t => t.Title.ToLower() == dto.Title.ToLower());
            // TODO: duplicate title check a good idea?  User might want to have multiple tasks with the same title,
            // like a daily repeatable task.  Keeping it here to show how to handle validation and errors.
            if (duplicate)
                throw new InvalidOperationException($"A task with the title '{dto.Title}' already exists.");

            var item = new TaskItem
            {
                Title = dto.Title,
                IsComplete = dto.IsComplete,
                DueBy = dto.DueBy
            };
            _db.Tasks.Add(item);
            await _db.SaveChangesAsync();
            return ToDto(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "CreateAsync failed for dto {@Dto}", dto);
            throw;
        }
    }

    public async Task<bool> UpdateAsync(int id, UpdateTaskDto dto)
    {
        try
        {
            var existing = await _db.Tasks.FindAsync(id);
            if (existing is null) return false;

            var duplicate = await _db.Tasks
                .AnyAsync(t => t.Id != id && t.Title.ToLower() == dto.Title.ToLower());
            if (duplicate)
                throw new InvalidOperationException($"A task with the title '{dto.Title}' already exists.");

            existing.Title = dto.Title;
            existing.IsComplete = dto.IsComplete;
            existing.DueBy = dto.DueBy;
            await _db.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "UpdateAsync failed for id {Id}", id);
            throw;
        }
    }

    public async Task<bool> DeleteAsync(int id)
    {
        try
        {
            var existing = await _db.Tasks.FindAsync(id);
            if (existing is null) return false;
            _db.Tasks.Remove(existing);
            await _db.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "DeleteAsync failed for id {Id}", id);
            throw;
        }
    }
}
