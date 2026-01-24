import { NextResponse } from "next/server";
import { PlaceService } from "@/application/services/PlaceService";
import { MockPlaceRepository } from "@/infrastructure/adapters/MockPlaceRepository";

const placeRepository = new MockPlaceRepository();
const placeService = new PlaceService(placeRepository);

export async function GET() {
  const result = await placeService.getAll();

  if (result.isLeft()) {
    return NextResponse.json({ error: result.value.message }, { status: 500 });
  }

  const places = result.value;
  return NextResponse.json(
    {
      data: places.map((place) => ({
        id: place.id,
        name: place.name,
        description: place.description,
        status: place.status,
        coordinates: {
          latitude: place.coordinates.latitude,
          longitude: place.coordinates.longitude,
        },
      })),
      count: places.length,
    },
    { status: 200 }
  );
}
