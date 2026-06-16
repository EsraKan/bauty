FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["BeautySalonCRM.API/BeautySalonCRM.API.csproj", "BeautySalonCRM.API/"]
COPY ["BeautySalonCRM.Domain/BeautySalonCRM.Domain.csproj", "BeautySalonCRM.Domain/"]
COPY ["BeautySalonCRM.Infrastructure/BeautySalonCRM.Infrastructure.csproj", "BeautySalonCRM.Infrastructure/"]
COPY ["BeautySalonCRM.Shared/BeautySalonCRM.Shared.csproj", "BeautySalonCRM.Shared/"]
RUN dotnet restore "BeautySalonCRM.API/BeautySalonCRM.API.csproj"
COPY . .
WORKDIR "/src/BeautySalonCRM.API"
RUN dotnet publish "BeautySalonCRM.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "BeautySalonCRM.API.dll"]
