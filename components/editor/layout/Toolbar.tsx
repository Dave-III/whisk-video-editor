import Image from "next/image"

export default function Toolbar() {
  return (
    <div className="
      editor-toolbar
      h-16
      border-b
      border-zinc-700
      bg-zinc-900
      flex
      items-center
      justify-center
      gap-3
      px-3
      shadow-md
      shadow-black/20
    ">

      <Image
        src="/whisk-logo.png"
        alt="Whisk game logo"
        width={640}
        height={360}
        priority
        className="h-9 w-auto object-contain sm:h-11"
      />

      <h1 className="
        text-xl
        sm:text-3xl
        font-bold
        tracking-wide
        text-white
      ">
        Whisk Video Editor
      </h1>

    </div>
  )
}
