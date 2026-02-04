export async function POST(req) {
  try {
    const { location, radius = 5000, type } = await req.json();

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          error: "Google Maps API key missing",
        },
        { status: 500 }
      );
    }

    // Build request body (v1 format)
    const body = {
      includedTypes: type ? [type] : ["tourist_attraction"],

      maxResultCount: 15,

      locationRestriction: {
        circle: {
          center: {
            latitude: location.lat,
            longitude: location.lng,
          },
          radius,
        },
      },
    };

    const response = await fetch(
      "https://places.googleapis.com/v1/places:searchNearby",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          "X-Goog-Api-Key": apiKey,

          // IMPORTANT: controls what fields you get back
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.location,places.rating,places.userRatingCount,places.types",
        },

        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "Google Places API failed"
      );
    }

    // Transform to your format
    const places = (data.places || []).map((place) => ({
      id: place.id,

      name: place.displayName?.text,

      location: {
        lat: place.location.latitude,
        lng: place.location.longitude,
      },

      rating: place.rating || 0,

      totalReviews: place.userRatingCount || 0,

      types: place.types || [],
    }));

    return Response.json({
      success: true,
      data: {
        places,
      },
    });
  } catch (error) {
    console.log("Places API error:", error);

    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}