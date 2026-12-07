# WorkForge Backend

Spring Boot + Maven REST API foundation for the WorkForge Owner/Management web application.

Only the application bootstrap is present. Authentication, database connectivity, controllers, services, repositories, entities, DTOs, and business logic will be introduced in later phases.

## Commands

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.12' # Example: set this to your local JDK 21 installation
.\mvnw.cmd spring-boot:run
.\mvnw.cmd test
```

Requires a Java 21 JDK. Set `JAVA_HOME` to your local JDK 21 installation before running the wrapper; the path above is an example. The checked-in Maven Wrapper pins Maven 3.9.16 and verifies its distribution checksum. The first run downloads Maven into the user's Maven cache.

PostgreSQL connection settings are supplied through `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. Spring Boot reads these environment variables; it does not load the root `.env.example` file automatically. No schema or production database connection is configured.

