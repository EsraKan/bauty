using BeautySalonCRM.Domain.DTOs;

namespace BeautySalonCRM.Domain.Interfaces;

public interface IAppointmentService
{
    Task<AppointmentDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<AppointmentDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<AppointmentDto> CreateAsync(CreateAppointmentRequest request, CancellationToken cancellationToken = default);
    Task UpdateAsync(Guid id, UpdateAppointmentRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
