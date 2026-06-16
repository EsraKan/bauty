using BeautySalonCRM.Domain.DTOs;

namespace BeautySalonCRM.Domain.Interfaces;

public interface IReminderService
{
    Task<ReminderRuleDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ReminderRuleDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<ReminderRuleDto> CreateAsync(ReminderRuleDto request, CancellationToken cancellationToken = default);
    Task UpdateAsync(Guid id, ReminderRuleDto request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
