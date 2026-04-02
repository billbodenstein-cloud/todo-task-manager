using System.ComponentModel.DataAnnotations;

namespace TodoBackend.Models;

public class TaskItem
{
    [Key]
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public bool IsComplete { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DueBy { get; set; }
}
