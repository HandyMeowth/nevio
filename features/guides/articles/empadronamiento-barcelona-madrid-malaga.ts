import type { Article } from "@/features/guides/articles/types";

export const empadronamientoBarcelonaMadridMalaga: Article = {
  slug: "empadronamiento-barcelona-madrid-malaga",
  category: "living",
  language: "en",
  checkedOn: "2026-12-19",
  title: "Empadronamiento: registering your address in Barcelona, Madrid or Málaga",
  description:
    "What the padrón is, why you need it, the documents to bring and how to book the appointment in Barcelona, Madrid and Málaga.",
  intro:
    "The padrón municipal is the town hall's register of the people who live in the town. Registering in it, the empadronamiento, is one of the first steps after you move: many other procedures ask for proof that you are registered.",
  sections: [
    {
      heading: "Who must register",
      paragraphs: [
        "Everyone who lives in Spain, Spanish or foreign, must register in the padrón of the town where they live. If you live in more than one town during the year, you register where you spend the most time.",
        "When you move to another town, you ask for registration in the new one, and the new town hall tells the old one.",
        "Registering is free.",
      ],
    },
    {
      heading: "What to bring",
      paragraphs: [
        "An identity document: your passport, or your NIE certificate or residence card if you already have one.",
        "Proof of your address: usually your rental contract or the title deeds. If you rent a room and the contract is not in your name, bring a signed authorisation from the owner or from the person who signed the rental contract, with a copy of their identity document.",
        "Each town hall publishes its own list of accepted documents. Check it before your appointment.",
      ],
    },
    {
      heading: "Barcelona",
      paragraphs: [
        "You can apply online on the city's Virtual Office with a digital certificate, or in person at a citizen service office (OAC) with an appointment booked at ajuntament.barcelona.cat/cita or by calling 010, which is free.",
      ],
    },
    {
      heading: "Madrid",
      paragraphs: [
        "You can apply online on the city's electronic office (sede.madrid.es), or in person at a Línea Madrid citizen office with an appointment booked at madrid.es/citaprevia.",
      ],
    },
    {
      heading: "Málaga",
      paragraphs: [
        "The procedure is handled by the city's tax management body (Gestión Tributaria, GESTRISAM). You can apply online through the city's electronic office or in person at a municipal citizen office (OMAC), with an appointment.",
      ],
    },
    {
      heading: "If you are not an EU citizen",
      paragraphs: [
        "Non-EU citizens without permanent residence must renew their registration every two years. If they do not, the town hall can remove them from the register.",
      ],
    },
  ],
  limits: [
    "Residence permits, the NIE and the EU registration certificate are separate procedures with the national authorities: see the guide on becoming autónomo as a foreigner.",
    "Other towns follow the same rules but have their own offices and booking systems.",
  ],
  sources: [
    {
      title: "Empadrona't! Com ho has de fer? (guia del padró, català i castellà)",
      publisher: "Ajuntament de Barcelona",
      url: "https://bcnroc.ajuntament.barcelona.cat/jspui/bitstream/11703/121943/1/Padr%c3%b3_Cat_Cast2.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Immigració: puc empadronar-me si estic vivint en una habitació?",
      publisher: "Ajuntament de Barcelona, Nova Ciutadania",
      url: "https://ajuntament.barcelona.cat/novaciutadania/sites/default/files/documents/8-immigracio-def.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Guía para el alta en el padrón en la sede electrónica",
      publisher: "Ayuntamiento de Madrid",
      url: "https://sede.madrid.es/UnidadesDescentralizadas/UDCEstadistica/TramitesMunicipales/Ficheros/Guia%20ALTA%20PADRON%20SEDE%20ORIENTADA%20AL%20CIUDADANO.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "El padrón municipal (hoja informativa)",
      publisher: "Comunidad de Madrid",
      url: "https://www.madrid.org/usupadron/pdf/hojas/castellano.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Padrón de Habitantes: información general",
      publisher: "Ayuntamiento de Málaga, GESTRISAM",
      url: "https://gestrisam.malaga.eu/export/sites/gestrisam/.galleries/Documentos-General/Padrxn_Habitantes_INFORMACION_GENERAL.pdf",
      consultedOn: "2026-12-19",
    },
    {
      title: "Padrón de Habitantes: renovación de las inscripciones de extranjeros no comunitarios",
      publisher: "Ayuntamiento de Málaga, GESTRISAM",
      url: "https://gestrisam.malaga.eu/export/sites/gestrisam/.galleries/Documentos-General/Padrxn_Habitantes_RENOVACION_INSCRIPCIONES.pdf",
      consultedOn: "2026-12-19",
    },
  ],
  tool: { href: "/guias/autonomo-in-spain-as-a-foreigner", label: "Next step: becoming autónomo as a foreigner" },
};
