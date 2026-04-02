using System.ComponentModel.DataAnnotations;

namespace TodoBackend.Dtos;

public record CreateTaskDto(
    [Required, MaxLength(500)] string Title,
    bool IsComplete = false,
    DateTime? DueBy = null);
