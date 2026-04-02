namespace TodoBackend.Dtos;

public record TaskItemDto(int Id, string Title, bool IsComplete, DateTime CreatedAt, DateTime? DueBy);
