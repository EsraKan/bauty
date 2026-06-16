namespace BeautySalonCRM.API.Models;

public record Customer(Guid Id, string FullName, string Phone, DateTime CreatedAt);
public record ServiceItem(Guid Id, string Name, string Description, decimal Price, string Frequency);
public record Appointment(Guid Id, Guid CustomerId, Guid ServiceId, DateTime Date, string Notes);
public record CustomerRequest(string FullName, string Phone);
public record AppointmentRequest(Guid CustomerId, Guid ServiceId, DateTime Date, string Notes);
public record AppointmentDetails(Guid AppointmentId, string CustomerName, string ServiceName, DateTime Date, string Notes);
public record CalendarMonth(string Month, List<AppointmentDetails> Appointments);
