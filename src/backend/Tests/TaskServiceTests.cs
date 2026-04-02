using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Xunit;
using TodoBackend.Data;
using TodoBackend.Dtos;
using TodoBackend.Services;

namespace TodoBackend.Tests;

public class TaskServiceTests
{
    private AppDbContext CreateInMemoryDb(string dbName)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(dbName)
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateAndGetTask_Works()
    {
        using var db = CreateInMemoryDb(nameof(CreateAndGetTask_Works));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        var due = DateTime.UtcNow.AddDays(7);
        var created = await service.CreateAsync(new CreateTaskDto("Test", DueBy: due));

        var fetched = await service.GetAsync(created.Id);
        Assert.NotNull(fetched);
        Assert.Equal("Test", fetched!.Title);
        Assert.NotNull(fetched.DueBy);
        Assert.Equal(due.Date, fetched.DueBy!.Value.Date);
    }

    [Fact]
    public async Task UpdateTask_Works()
    {
        using var db = CreateInMemoryDb(nameof(UpdateTask_Works));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        var created = await service.CreateAsync(new CreateTaskDto("Before", DueBy: DateTime.UtcNow.AddDays(3)));

        var ok = await service.UpdateAsync(created.Id, new UpdateTaskDto("After", created.IsComplete, created.DueBy));

        Assert.True(ok);
        var fetched = await service.GetAsync(created.Id);
        Assert.Equal("After", fetched!.Title);
    }

    [Fact]
    public async Task DeleteTask_Works()
    {
        using var db = CreateInMemoryDb(nameof(DeleteTask_Works));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        var created = await service.CreateAsync(new CreateTaskDto("ToDelete", DueBy: DateTime.UtcNow.AddDays(1)));

        var ok = await service.DeleteAsync(created.Id);
        Assert.True(ok);
        var fetched = await service.GetAsync(created.Id);
        Assert.Null(fetched);
    }
}
