using System.Text.Json;
using BeautySalonCRM.API.Models;

namespace BeautySalonCRM.API.Services;

public class SalonDataStore
{
    private readonly string _storagePath;
    private readonly object _locker = new();

    public List<Customer> Customers { get; } = new();
    public List<ServiceItem> Services { get; }
    public List<Appointment> Appointments { get; } = new();

    public SalonDataStore()
    {
        _storagePath = Path.Combine(AppContext.BaseDirectory, "salon-data.json");

        Services = new List<ServiceItem>
        {
            new(Guid.Parse("5c0c1f8c-44de-4f02-9f2a-1a113ad7a2f0"), "Saç Kesimi", "Profesyonel saç kesimi ve şekillendirme.", 450m, "Tek seferlik"),
            new(Guid.Parse("d0a5bea2-1d4b-4d26-9b6e-89f9c3f36b40"), "Cilt Bakımı", "Derinlemesine cilt bakımı ve yenileme.", 650m, "Tek seferlik"),
            new(Guid.Parse("8b958072-c89a-4ea4-9a84-4f9a58742213"), "Manikür & Pedikür", "El ve ayak bakımında tam paket hizmet.", 350m, "Tek seferlik"),
            new(Guid.Parse("3f79dbfa-72ff-4ba1-aa90-7aea0f8520d8"), "Kaş Tasarımı", "Kaş şekillendirme ve renklendirme.", 250m, "Tek seferlik"),
            new(Guid.Parse("beb8f5c6-e8b3-4d45-bd1a-7c5a1c49e30d"), "Yıllık Bakım Paketi", "Tüm yıl boyunca ayda bir bakım planı.", 4500m, "Yıllık")
        };

        Load();
    }

    private record SalonDataState(List<Customer> Customers, List<Appointment> Appointments);

    public Customer? GetCustomer(Guid id) => Customers.FirstOrDefault(x => x.Id == id);
    public ServiceItem? GetService(Guid id) => Services.FirstOrDefault(x => x.Id == id);

    public void AddCustomer(Customer customer)
    {
        Customers.Add(customer);
        Save();
    }

    public void AddAppointment(Appointment appointment)
    {
        Appointments.Add(appointment);
        Save();
    }

    private void Load()
    {
        if (!File.Exists(_storagePath))
        {
            Save();
            return;
        }

        try
        {
            var json = File.ReadAllText(_storagePath);
            if (string.IsNullOrWhiteSpace(json))
            {
                return;
            }

            var state = JsonSerializer.Deserialize<SalonDataState>(json);
            if (state is not null)
            {
                Customers.AddRange(state.Customers);
                Appointments.AddRange(state.Appointments);
            }
        }
        catch
        {
            // Eğer yükleme başarısız olursa, uygulama çalışmaya devam eder.
        }
    }

    private void Save()
    {
        lock (_locker)
        {
            var state = new SalonDataState(Customers, Appointments);
            var json = JsonSerializer.Serialize(state, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(_storagePath, json);
        }
    }
}
