namespace ParkingManagement.Domain.Interfaces
{
    /// <summary>
    /// Unit of Work - quản lý transaction và commit thay đổi
    /// </summary>
    public interface IUnitOfWork : IDisposable
    {
        IRepository<TEntity> Repository<TEntity>() where TEntity : class;
        Task<int> SaveChangesAsync();
        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();
    }
}
