export const AVATARS = [
  { id: "pet-1-tabby-cat", label: "花园狸花猫", src: "/avatars/pet-1-tabby-cat.png" },
  { id: "pet-2-golden-dog", label: "雏菊金毛", src: "/avatars/pet-2-golden-dog.png" },
  { id: "pet-3-ragdoll-cat", label: "花墙布偶猫", src: "/avatars/pet-3-ragdoll-cat.png" },
  { id: "pet-4-white-dog", label: "白色卷毛犬", src: "/avatars/pet-4-white-dog.png" },
  { id: "pet-5-stone-cat", label: "石墙狸花猫", src: "/avatars/pet-5-stone-cat.png" },
  { id: "pet-6-puppy", label: "花园小狗", src: "/avatars/pet-6-puppy.png" },
  { id: "pet-7-sleepy-cat", label: "午睡灰白猫", src: "/avatars/pet-7-sleepy-cat.png" },
  { id: "pet-8-corgi", label: "栅栏柯基", src: "/avatars/pet-8-corgi.png" },
];

interface AvatarProps {
  id?: string;
  sizeClass?: string;
}

export function Avatar({ id, sizeClass = "w-full h-full" }: AvatarProps) {
  const avatar = AVATARS.find((item) => item.id === id) || AVATARS[0];

  return (
    <img
      src={avatar.src}
      alt={avatar.label}
      className={`${sizeClass} block object-contain bg-[#fbf5e8]`}
      draggable={false}
    />
  );
}
