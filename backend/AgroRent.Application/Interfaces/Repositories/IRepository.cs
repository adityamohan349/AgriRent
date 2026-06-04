using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using AgriRent.Domain.Common;
using System.Linq.Expressions;

namespace AgriRent.Application.Interfaces.Repositories
{
    public interface IRepository<T> where T : BaseEntity
    {
        // Get single entity by Id
        Task<T> GetByIdAsync(Guid id);

        // Get all entities
        Task<IEnumerable<T>> GetAllAsync();

        // Get entities matching a condition
        // e.g. GetAsync(e => e.IsAvailable == true)
        Task<IEnumerable<T>> GetAsync(Expression<Func<T, bool>> predicate);

        // Get single entity matching condition
        Task<T> GetSingleAsync(Expression<Func<T, bool>> predicate);

        // Add new entity
        Task AddAsync(T entity);

        // Update existing entity
        void Update(T entity);

        // Delete entity
        void Delete(T entity);

        // Check if entity exists
        Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate);
    }
}
