using BeautySalonCRM.Domain.DTOs;

namespace BeautySalonCRM.Domain.Interfaces;

public interface IPackageService
{
    Task<PackageDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<PackageDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<PackageDto> CreateAsync(CreatePackageRequest request, CancellationToken cancellationToken = default);
    Task UpdateAsync(Guid id, UpdatePackageRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
