using TodoBackend.Dtos;

namespace TodoBackend.Services;

public interface ITaskService
{
    Task<List<TaskItemDto>> GetAllAsync();
    Task<TaskItemDto?> GetAsync(int id);
    Task<TaskItemDto> CreateAsync(CreateTaskDto dto);
    Task<bool> UpdateAsync(int id, UpdateTaskDto dto);
    Task<bool> DeleteAsync(int id);
}
