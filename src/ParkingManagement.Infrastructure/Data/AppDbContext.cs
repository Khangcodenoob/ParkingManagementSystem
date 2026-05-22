using Microsoft.EntityFrameworkCore;
using ParkingManagement.Domain.Entities;
using ParkingManagement.Domain.Enums;

namespace ParkingManagement.Infrastructure.Data
{
    /// <summary>
    /// DbContext chính của ứng dụng - Code First
    /// </summary>
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        // DbSet cho các bảng
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<VehicleType> VehicleTypes { get; set; }
        public DbSet<ParkingTicket> ParkingTickets { get; set; }
        public DbSet<PriceRule> PriceRules { get; set; }
        public DbSet<Visitor> Visitors { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<EntryExitLog> EntryExitLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ===== ROLE =====
            modelBuilder.Entity<Role>(e =>
            {
                e.HasKey(r => r.Id);
                e.Property(r => r.Name).IsRequired().HasMaxLength(50);
                e.HasIndex(r => r.Name).IsUnique();
            });

            // ===== USER =====
            modelBuilder.Entity<User>(e =>
            {
                e.HasKey(u => u.Id);
                e.Property(u => u.Username).IsRequired().HasMaxLength(50);
                e.HasIndex(u => u.Username).IsUnique();
                e.Property(u => u.PasswordHash).IsRequired();
                e.Property(u => u.FullName).IsRequired().HasMaxLength(100);
                e.Property(u => u.Email).HasMaxLength(100);
                e.Property(u => u.PhoneNumber).HasMaxLength(15);

                e.HasOne(u => u.Role)
                    .WithMany(r => r.Users)
                    .HasForeignKey(u => u.RoleId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // ===== VEHICLE TYPE =====
            modelBuilder.Entity<VehicleType>(e =>
            {
                e.HasKey(vt => vt.Id);
                e.Property(vt => vt.Name).IsRequired().HasMaxLength(50);
                e.Property(vt => vt.Category).HasConversion<string>();
            });

            // ===== VEHICLE =====
            modelBuilder.Entity<Vehicle>(e =>
            {
                e.HasKey(v => v.Id);
                e.Property(v => v.LicensePlate).IsRequired().HasMaxLength(20);
                e.HasIndex(v => v.LicensePlate).IsUnique();
                e.Property(v => v.OwnerName).IsRequired().HasMaxLength(100);
                e.Property(v => v.OwnerPhone).IsRequired().HasMaxLength(15);
                e.Property(v => v.Color).HasMaxLength(30);
                e.Property(v => v.Brand).HasMaxLength(50);

                e.HasOne(v => v.VehicleType)
                    .WithMany(vt => vt.Vehicles)
                    .HasForeignKey(v => v.VehicleTypeId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // ===== PRICE RULE =====
            modelBuilder.Entity<PriceRule>(e =>
            {
                e.HasKey(p => p.Id);
                e.Property(p => p.Name).IsRequired().HasMaxLength(100);
                e.Property(p => p.Price).HasColumnType("decimal(18,2)");
                e.Property(p => p.PricingType).HasConversion<string>();

                e.HasOne(p => p.VehicleType)
                    .WithMany(vt => vt.PriceRules)
                    .HasForeignKey(p => p.VehicleTypeId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // ===== PARKING TICKET =====
            modelBuilder.Entity<ParkingTicket>(e =>
            {
                e.HasKey(t => t.Id);
                e.Property(t => t.TicketCode).IsRequired().HasMaxLength(20);
                e.HasIndex(t => t.TicketCode).IsUnique();
                e.Property(t => t.Fee).HasColumnType("decimal(18,2)");
                e.Property(t => t.Status).HasConversion<string>();

                e.HasOne(t => t.Vehicle)
                    .WithMany(v => v.ParkingTickets)
                    .HasForeignKey(t => t.VehicleId)
                    .OnDelete(DeleteBehavior.Restrict);

                e.HasOne(t => t.PriceRule)
                    .WithMany()
                    .HasForeignKey(t => t.PriceRuleId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Hai FK đến User - phải dùng NoAction tránh multiple cascade
                e.HasOne(t => t.CheckedInByUser)
                    .WithMany()
                    .HasForeignKey(t => t.CheckedInByUserId)
                    .OnDelete(DeleteBehavior.NoAction);

                e.HasOne(t => t.CheckedOutByUser)
                    .WithMany()
                    .HasForeignKey(t => t.CheckedOutByUserId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // ===== PAYMENT =====
            modelBuilder.Entity<Payment>(e =>
            {
                e.HasKey(p => p.Id);
                e.Property(p => p.Amount).HasColumnType("decimal(18,2)");
                e.Property(p => p.PaymentMethod).HasMaxLength(50);
                e.Property(p => p.TransactionCode).HasMaxLength(100);

                e.HasOne(p => p.ParkingTicket)
                    .WithOne(t => t.Payment)
                    .HasForeignKey<Payment>(p => p.ParkingTicketId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ===== VISITOR =====
            modelBuilder.Entity<Visitor>(e =>
            {
                e.HasKey(v => v.Id);
                e.Property(v => v.FullName).IsRequired().HasMaxLength(100);
                e.Property(v => v.PhoneNumber).IsRequired().HasMaxLength(15);
                e.Property(v => v.IdCardNumber).IsRequired().HasMaxLength(20);
                e.Property(v => v.Purpose).IsRequired().HasMaxLength(200);
                e.Property(v => v.Status).HasConversion<string>();

                e.HasOne(v => v.RegisteredByUser)
                    .WithMany()
                    .HasForeignKey(v => v.RegisteredByUserId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // ===== ENTRY EXIT LOG =====
            modelBuilder.Entity<EntryExitLog>(e =>
            {
                e.HasKey(l => l.Id);
                e.Property(l => l.EntityType).IsRequired().HasMaxLength(20);
                e.Property(l => l.Action).IsRequired().HasMaxLength(20);
                e.Property(l => l.Description).HasMaxLength(500);

                e.HasOne(l => l.PerformedByUser)
                    .WithMany()
                    .HasForeignKey(l => l.PerformedByUserId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // Seed dữ liệu ban đầu
            SeedData(modelBuilder);
        }

        private static void SeedData(ModelBuilder modelBuilder)
        {
            // Seed Roles
            modelBuilder.Entity<Role>().HasData(
                new Role { Id = 1, Name = "Admin", Description = "Quản trị viên", CreatedAt = new DateTime(2024, 1, 1) },
                new Role { Id = 2, Name = "Staff", Description = "Nhân viên bảo vệ", CreatedAt = new DateTime(2024, 1, 1) }
            );

            // Seed Users (BCrypt hash của "Admin@123" và "Staff@123")
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Username = "admin",
                    PasswordHash = "$2a$11$8q.zHJMGrWpPfJMcJlVxAOmZnkVD6hVnHpbf8XZrV1v8u1b8G4Dby",
                    FullName = "Quản Trị Viên",
                    Email = "admin@parking.com",
                    PhoneNumber = "0900000001",
                    RoleId = 1,
                    IsActive = true,
                    CreatedAt = new DateTime(2024, 1, 1)
                },
                new User
                {
                    Id = 2,
                    Username = "staff01",
                    PasswordHash = "$2a$11$K7aR4sMLqPi7xJjAbbJlZOFYLdL9JMCaQ4VsPhAf3Rj3CYgMFJ4kO",
                    FullName = "Nhân Viên Bảo Vệ",
                    Email = "staff@parking.com",
                    PhoneNumber = "0900000002",
                    RoleId = 2,
                    IsActive = true,
                    CreatedAt = new DateTime(2024, 1, 1)
                }
            );

            // Seed VehicleTypes
            modelBuilder.Entity<VehicleType>().HasData(
                new VehicleType { Id = 1, Name = "Xe Máy", Category = VehicleCategory.Motorcycle, CreatedAt = new DateTime(2024, 1, 1) },
                new VehicleType { Id = 2, Name = "Ô Tô", Category = VehicleCategory.Car, CreatedAt = new DateTime(2024, 1, 1) },
                new VehicleType { Id = 3, Name = "Xe Đạp", Category = VehicleCategory.Bicycle, CreatedAt = new DateTime(2024, 1, 1) }
            );

            // Seed PriceRules
            modelBuilder.Entity<PriceRule>().HasData(
                new PriceRule { Id = 1, Name = "Xe Máy - Theo Lượt", PricingType = PricingType.PerEntry, Price = 5000, VehicleTypeId = 1, IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
                new PriceRule { Id = 2, Name = "Xe Máy - Theo Giờ", PricingType = PricingType.PerHour, Price = 3000, VehicleTypeId = 1, IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
                new PriceRule { Id = 3, Name = "Ô Tô - Theo Lượt", PricingType = PricingType.PerEntry, Price = 20000, VehicleTypeId = 2, IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
                new PriceRule { Id = 4, Name = "Ô Tô - Theo Giờ", PricingType = PricingType.PerHour, Price = 10000, VehicleTypeId = 2, IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
                new PriceRule { Id = 5, Name = "Xe Đạp - Miễn Phí", PricingType = PricingType.PerEntry, Price = 0, VehicleTypeId = 3, IsActive = true, CreatedAt = new DateTime(2024, 1, 1) }
            );
        }
    }
}
