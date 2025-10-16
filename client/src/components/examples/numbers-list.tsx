import { NumbersList } from "../numbers-list";

export default function NumbersListExample() {
  const mockNumbers = [
    "08012345678",
    "08098765432",
    "07011223344",
    "09012345678",
  ];

  return (
    <div className="p-8">
      <NumbersList
        provider="Walkdrove"
        country="Nigeria"
        app="TikTok"
        numbers={mockNumbers}
      />
    </div>
  );
}
