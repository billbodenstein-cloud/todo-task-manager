using TodoBackend.Models;

namespace TodoBackend.Services;

public interface ITaskService
{
    Task<List<TaskItem>> GetAllAsync();
    Task<TaskItem?> GetAsync(int id);
    Task<TaskItem> CreateAsync(TaskItem item);
    Task<bool> UpdateAsync(int id, TaskItem updated);
    Task<bool> DeleteAsync(int id);
}
