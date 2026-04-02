using System.ComponentModel.DataAnnotations;

namespace TodoBackend.Dtos;

public record UpdateTaskDto(
    [Required, MaxLength(500)] string Title,
    bool IsComplete,
    DateTime? DueBy);
