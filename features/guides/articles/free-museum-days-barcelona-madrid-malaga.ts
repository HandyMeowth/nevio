import type { Article } from "@/features/guides/articles/types";

export const freeMuseumDaysBarcelonaMadridMalaga: Article = {
  slug: "free-museum-days-barcelona-madrid-malaga",
  category: "living",
  language: "en",
  checkedOn: "2026-12-19",
  title: "Free museum hours in Barcelona, Madrid and Málaga",
  description:
    "When the big museums open for free: Sunday afternoons in Barcelona, the Prado's last two hours in Madrid, Sundays in Málaga.",
  intro:
    "Living in a Spanish city means you can go back to its museums as often as you like, and many of them open for free at set times. Here are the free slots of the main museums of Barcelona, Madrid and Málaga, taken from the museums' and the city halls' own pages.",
  sections: [
    {
      heading: "Barcelona",
      paragraphs: [
        "About a dozen paid museums and centres are free every Sunday from 3 pm, and several of them all day on the first Sunday of the month. Among them: the Museu d'Història de Barcelona (all its sites except Park Güell), the Museu del Disseny, the Museu de la Música and the Museu Blau.",
        "The Museu Picasso is free on the first Sunday of the month. The MNAC is free on the first Sunday of the month and on Saturdays from 3 pm. The CCCB is free on Sundays from 3 pm to 8 pm, with a booking.",
      ],
    },
    {
      heading: "Madrid",
      paragraphs: [
        "The Museo del Prado is free for everyone during its last two hours: Monday to Saturday from 6 pm to 8 pm, Sundays and public holidays from 5 pm to 7 pm. The free entry covers the permanent collection.",
      ],
    },
    {
      heading: "Málaga",
      paragraphs: [
        "The Museo Picasso Málaga is free for everyone every Sunday during its last two hours of opening.",
        "The Centre Pompidou Málaga is free on Sundays from 4 pm.",
      ],
    },
    {
      heading: "Before you go",
      paragraphs: [
        "Free slots change with exhibitions, holidays and seasons, and some need a booking. Check the museum's own page on the day.",
      ],
    },
  ],
  limits: [
    "Only the free slots open to everyone are listed. Many museums are also free for some groups, such as children, students or unemployed people.",
    "Temporary exhibitions are often not included in the free slots.",
  ],
  sources: [
    {
      title: "Diumenges de museu sense passar per taquilla",
      publisher: "Ajuntament de Barcelona, Museus Barcelona",
      url: "https://www.barcelona.cat/museusbarcelona/ca/detall/detail/diumenges-de-museu-sense-passar-per-taquilla-1620590",
      consultedOn: "2026-12-19",
    },
    {
      title: "Cada primer diumenge de mes, veniu als museus!",
      publisher: "Ajuntament de Barcelona, Info Barcelona",
      url: "https://www.barcelona.cat/infobarcelona/ca/cada-primer-diumenge-de-mes-veniu-als-museus-3-3_1032812.html",
      consultedOn: "2026-12-19",
    },
    {
      title: "Museo del Prado: horarios y entrada gratuita",
      publisher: "esMADRID, Ayuntamiento de Madrid",
      url: "https://www.esmadrid.com/informacion-turistica/museo-del-prado",
      consultedOn: "2026-12-19",
    },
    {
      title: "Centre Pompidou Málaga: acceso gratuito los domingos a partir de las 16:00",
      publisher: "Ayuntamiento de Málaga",
      url: "https://malaga.eu/visorcontenido/ANUDocumentDisplayer/177203/COMUNICADO.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Museo Picasso Málaga: entrada gratuita los domingos en las dos últimas horas",
      publisher: "Andalucía Informa",
      url: "https://andaluciainforma.eldiario.es/?p=34614",
      consultedOn: "2026-12-19",
    },
  ],
  tool: { href: "/newsletter", label: "Get life-in-Spain tips and tax news every Tuesday" },
};
