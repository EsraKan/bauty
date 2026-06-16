using BeautySalonCRM.Domain.DTOs;

namespace BeautySalonCRM.Domain.Interfaces;

public interface INotificationService
{
    Task SendAsync(NotificationDto notification, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<NotificationDto>> GetAllAsync(CancellationToken cancellationToken = default);
}
