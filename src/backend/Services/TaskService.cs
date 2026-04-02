using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using TodoBackend.Data;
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

    public async Task<List<TaskItem>> GetAllAsync()
    {
        try
        {
            return await _db.Tasks.OrderByDescending(t => t.CreatedAt).ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "GetAllAsync failed");
            throw;
        }
    }

    public async Task<TaskItem?> GetAsync(int id)
    {
        try
        {
            return await _db.Tasks.FindAsync(id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "GetAsync failed for id {Id}", id);
            throw;
        }
    }

    public async Task<TaskItem> CreateAsync(TaskItem item)
    {
        try
        {
            _db.Tasks.Add(item);
            await _db.SaveChangesAsync();
            return item;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "CreateAsync failed for item {@Item}", item);
            throw;
        }
    }

    public async Task<bool> UpdateAsync(int id, TaskItem updated)
    {
        try
        {
            var existing = await _db.Tasks.FindAsync(id);
            if (existing is null) return false;
            existing.Title = updated.Title;
            existing.IsComplete = updated.IsComplete;
            existing.DueBy = updated.DueBy;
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
