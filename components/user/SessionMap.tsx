import "leaflet/dist/leaflet.css";
import { Circle, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { Icon } from "leaflet";

type SessionMapProps = {
    latitude: number;
    longitude: number;
    radius: number | null;
    text: string | null;
};

const markerIcon = new Icon({ iconUrl: "/static/images/loading.png", iconSize: [40, 40], iconAnchor: [20, 41], popupAnchor: [0, -32] });

export default function SessionMap({ latitude, longitude, radius, text }: SessionMapProps) {
    const position: [number, number] = [latitude, longitude];
    return (
        <MapContainer style={{ width: "100%", height: "60vh" }} center={position} zoom={11} scrollWheelZoom>
            <TileLayer attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={position} icon={markerIcon}>
                <Popup>{text ?? `${latitude}, ${longitude}`}</Popup>
            </Marker>
            {radius !== null ? <Circle center={position} radius={radius * 1000} /> : null}
        </MapContainer>
    );
}
