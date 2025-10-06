# Laravel Integration UIX Application

Een M-Files User Interface Extensibility (UIX) Version 2 applicatie die integreert met een externe Laravel webapplicatie. Wanneer een object in M-Files wordt geselecteerd, toont de applicatie een extra tab met object-specifieke data uit je Laravel applicatie.

## Functionaliteit

- **Automatische tab detectie**: Toont een "Laravel Data" tab wanneer exact één object is geselecteerd
- **Object context**: Stuurt object informatie mee naar Laravel (type, ID, versie)
- **Gebruikers authenticatie**: Stuurt M-Files gebruikersnaam mee
- **Beveiligde communicatie**: Gebruikt een secret key voor autorisatie
- **Responsive dashboard**: Toont Laravel applicatie in een iframe binnen M-Files

## Installatie

### Stap 1: Configureer de applicatie

Open `dist/main.js` en pas de configuratie aan:

```javascript
const CONFIG = {
    // Je Laravel applicatie basis URL
    laravelBaseUrl: "https://jouw-laravel-app.nl/mfiles-integration",
    
    // Secret key voor autorisatie (moet overeenkomen met Laravel configuratie)
    secretKey: "jouw-geheime-sleutel-hier",
    
    // Dashboard configuratie
    dashboardId: "LaravelDashboard",
    tabName: "Laravel Data"
};
```

### Stap 2: Maak het installatie pakket

1. Zip de inhoud van de `dist` folder (niet de folder zelf)
2. Hernoem de .zip extensie naar `.mfappx`

**Alternatief via PowerShell:**
```powershell
cd "Samples\UIX Applications\Version2\LaravelIntegration\dist"
Compress-Archive -Path * -DestinationPath ..\LaravelIntegration.zip
Rename-Item ..\LaravelIntegration.zip LaravelIntegration.mfappx
```

### Stap 3: Installeer in M-Files

1. Open M-Files Admin
2. Ga naar de vault waar je de applicatie wilt installeren
3. Navigeer naar **Applicaties**
4. Klik **Installeren** en selecteer het `.mfappx` bestand
5. Activeer de applicatie

## Laravel Backend Configuratie

Je Laravel applicatie moet een endpoint hebben dat de volgende parameters accepteert:

### URL Parameters

- `objectType` - M-Files object type ID (integer)
- `objectID` - M-Files object ID (integer)  
- `objectVersion` - M-Files object versie nummer (integer)
- `username` - M-Files gebruikersnaam (string)
- `secret` - Autorisatie sleutel (string)

### Voorbeeld Laravel Route

```php
// routes/web.php
Route::get('/mfiles-integration', function (Request $request) {
    // Valideer de secret key
    if ($request->secret !== config('mfiles.secret_key')) {
        abort(403, 'Unauthorized');
    }
    
    $objectType = $request->objectType;
    $objectID = $request->objectID;
    $objectVersion = $request->objectVersion;
    $username = $request->username;
    
    // Haal data op basis van object informatie
    $data = YourModel::where('mfiles_object_type', $objectType)
                     ->where('mfiles_object_id', $objectID)
                     ->first();
    
    return view('mfiles.integration', compact('data', 'username'));
});
```

### Voorbeeld .env configuratie

```env
MFILES_SECRET_KEY=jouw-geheime-sleutel-hier
```

### Voorbeeld config bestand

```php
// config/mfiles.php
return [
    'secret_key' => env('MFILES_SECRET_KEY'),
];
```

## Beveiliging

### Productie Overwegingen

⚠️ **BELANGRIJK voor productie gebruik:**

1. **Secret Key Beveiliging**
   - Bewaar de secret key NIET in de JavaScript code voor productie
   - Gebruik M-Files vault configuratie om de key veilig op te slaan
   - Implementeer token-based authenticatie voor betere beveiliging

2. **HTTPS Vereist**
   - Gebruik altijd HTTPS voor je Laravel applicatie
   - Configureer correcte CORS headers in Laravel

3. **Laravel CORS Configuratie**
   ```php
   // config/cors.php
   'paths' => ['mfiles-integration'],
   'allowed_origins' => ['https://jouw-mfiles-server.nl'],
   'allowed_methods' => ['GET'],
   ```

4. **Iframe Security**
   - Het iframe gebruikt `sandbox` attributen voor beveiliging
   - Pas deze aan op basis van je specifieke behoeften

## Troubleshooting

### Tab wordt niet getoond
- Controleer of exact 1 object is geselecteerd (niet meerdere)
- Bekijk de browser console (F12) voor eventuele fouten

### Laravel app laadt niet
- Controleer de `laravelBaseUrl` in CONFIG
- Controleer CORS configuratie in Laravel
- Controleer of HTTPS certificaat geldig is
- Bekijk Network tab in browser DevTools

### "Unauthorized" foutmelding
- Controleer of de `secretKey` overeenkomt in beide applicaties
- Controleer Laravel logs voor authenticatie fouten

## Aanpassingen

### Tab naam wijzigen
Pas `tabName` aan in de CONFIG sectie van `main.js`.

### URL parameters toevoegen
Voeg extra parameters toe in `main.js` bij het bouwen van de URL:

```javascript
const params = new URLSearchParams({
    objectType: objVer.ObjVer.Type.toString(),
    objectID: objVer.ObjVer.ID.toString(),
    objectVersion: objVer.ObjVer.Version.toString(),
    username: username,
    secret: CONFIG.secretKey,
    // Voeg je eigen parameters toe:
    customParam: "waarde"
});
```

## Technische Details

- **M-Files UIX Version**: 2 (voor nieuwe Desktop en Web clients)
- **Schema**: appdef-client-v5.xsd
- **Browser Compatibiliteit**: Moderne browsers (ES6+)
- **Dependencies**: Geen externe libraries vereist

## Support

Voor vragen over M-Files UIX development:
- [M-Files Developer Portal](http://developer.m-files.com)
- [M-Files Community](https://community.m-files.com)

Voor Laravel specifieke vragen:
- [Laravel Documentation](https://laravel.com/docs)

## License

Zie LICENSE.md in de root van deze repository.
