import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { PET_CATALOG } from "../data/petCatalog";
import { getDefaultSkinId, getSkin } from "../data/skinCatalog";
import type { CustomPet } from "../types/pet";
import { PetRenderer } from "./PetRenderer";

interface CharacterPickerProps {
  selectedCharacterId: string;
  petName: string;
  customPets: CustomPet[];
  onSelect: (characterId: string) => void;
  onNameChange: (name: string) => void;
  onAddCustomPet: (pet: CustomPet) => void;
}

export function CharacterPicker({
  selectedCharacterId,
  petName,
  customPets,
  onSelect,
  onNameChange,
  onAddCustomPet,
}: CharacterPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setUploadError("Use PNG, JPG, GIF, or WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Images must be under 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const displayName = file.name.replace(/\.[^.]+$/, "") || "Custom Pet";
      onAddCustomPet({
        id: `custom-${Date.now()}`,
        displayName,
        image: String(reader.result),
        createdAt: Date.now(),
      });
      onNameChange(displayName);
      setUploadError(null);
    };
    reader.onerror = () => setUploadError("Could not read that image.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <section className="dashboard-panel picker-panel">
      <div className="panel-heading">
        <p className="eyebrow">Characters</p>
        <h2>Choose a companion</h2>
        <p>Free characters work now. Premium-ready cards are visible but locked.</p>
      </div>

      <label className="name-field">
        <span>Pet name</span>
        <input value={petName} maxLength={24} onChange={(event) => onNameChange(event.target.value)} />
      </label>

      <div className="catalog-grid">
        {PET_CATALOG.map((character) => {
          const locked = character.unlockType === "premium";
          const skin = getSkin(getDefaultSkinId(character.id));
          return (
            <button
              type="button"
              key={character.id}
              className={`catalog-card ${selectedCharacterId === character.id ? "selected" : ""}`}
              disabled={locked}
              onClick={() => onSelect(character.id)}
            >
              <div className="catalog-preview">
                <PetRenderer character={character} skin={skin} state="idle" size={76} />
              </div>
              <span className="catalog-title">{character.displayName}</span>
              <span className="catalog-meta">{character.species}</span>
              <span className={`pill ${locked ? "pill-locked" : "pill-free"}`}>
                {locked ? "Premium" : character.personality}
              </span>
            </button>
          );
        })}
      </div>

      <div className="upload-strip">
        <div>
          <strong>Custom image</strong>
          <span>{customPets.length ? `${customPets.length} saved` : "Upload support is ready"}</span>
        </div>
        <button type="button" className="secondary-action" onClick={() => fileInputRef.current?.click()}>
          Upload
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
          onChange={handleFileSelect}
        />
      </div>
      {uploadError && <p className="inline-error">{uploadError}</p>}
    </section>
  );
}
