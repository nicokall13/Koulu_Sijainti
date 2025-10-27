const express = require("express");
const app = express();
const PORT = 3000;


app.get("/location-info", async (req, res) => {
  const lat = req.query.lat;
  const lon = req.query.lon;

  // Tarkistus
  if (!lat || !lon) {
    return res.status(400).json({
      error: "Anna lat ja lon parametrit"
    });
  }

  try {
    // Hae kaupungin nimi, ChatGPT suositteli "headers:" käyttöä koska saattaa tuottaa ongelmia nominatim API:n kanssa.
    const placeURL = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const placeResponse = await fetch(placeURL, {
      headers: { "User-Agent": "NodeJS App" },
    });
    const placeData = await placeResponse.json();

    // Määrittele kaupunki ja maa.
    const city = placeData.address?.city || "";
    const country = placeData.address?.country || "";

    // Hae säätiedot
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    const temperature = weatherData.current_weather?.temperature ?? null;

    // Hae kaupungin kuvaus
    let description = "No description available";
    if (city) {
      const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`;
      const wikiResponse = await fetch(wikiUrl);
      if (wikiResponse.ok) {
        const wikiData = await wikiResponse.json();
        description = wikiData.extract || description;
      }
    }

    // Yhdistä data
    res.json({
      city: `${city}${country ? ", " + country : ""}`,
      temperature,
      description,
      coordinates: {
        lat: parseFloat(lat),
        lon: parseFloat(lon),
      },
    });
    
  } catch (error) {
    console.error("Virhe:", error);
    res.status(500).json({
      error: "Virhe haettaessa dataa",
    });
  }
});


app.listen(PORT, () => {
  console.log(`Serveri käynnissä osoitteessa http://localhost:${PORT}`);
});