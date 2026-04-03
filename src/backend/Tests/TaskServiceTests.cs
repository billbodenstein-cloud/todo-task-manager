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

    [Fact]
    public async Task CreateAsync_DuplicateTitle_Throws()
    {
        using var db = CreateInMemoryDb(nameof(CreateAsync_DuplicateTitle_Throws));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        await service.CreateAsync(new CreateTaskDto("Duplicate Title"));
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CreateAsync(new CreateTaskDto("Duplicate Title")));
    }

    [Fact]
    public async Task CreateAsync_DuplicateTitle_CaseInsensitive_Throws()
    {
        using var db = CreateInMemoryDb(nameof(CreateAsync_DuplicateTitle_CaseInsensitive_Throws));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        await service.CreateAsync(new CreateTaskDto("My Task"));
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CreateAsync(new CreateTaskDto("MY TASK")));
    }

    [Fact]
    public async Task UpdateAsync_DuplicateTitle_Throws()
    {
        using var db = CreateInMemoryDb(nameof(UpdateAsync_DuplicateTitle_Throws));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        await service.CreateAsync(new CreateTaskDto("Existing Task"));
        var second = await service.CreateAsync(new CreateTaskDto("Second Task"));

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.UpdateAsync(second.Id, new UpdateTaskDto("Existing Task", second.IsComplete, second.DueBy)));
    }

    [Fact]
    public async Task UpdateAsync_SameTitle_Succeeds()
    {
        using var db = CreateInMemoryDb(nameof(UpdateAsync_SameTitle_Succeeds));
        var logger = new Microsoft.Extensions.Logging.Abstractions.NullLogger<TodoBackend.Services.TaskService>();
        var service = new TodoBackend.Services.TaskService(db, logger);

        var task = await service.CreateAsync(new CreateTaskDto("My Task"));

        // Saving with the same title (e.g. only changing isComplete) should not throw
        var ok = await service.UpdateAsync(task.Id, new UpdateTaskDto("My Task", true, task.DueBy));
        Assert.True(ok);
    }
}
