// All page copy lives here. Edit this file to change text, numbers or areas.

export const business = {
  name: 'Green World Relocators',
  phone: '9894709020',
  whatsapp: '919894709020',
  url: 'https://green-world-relocators-madurai.vercel.app/',
};

export const telLink = `tel:+${business.whatsapp}`;
export const whatsappLink = (message) =>
  `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`;
export const greeting = 'Hello Green World Relocators, I am planning a move in Madurai and would like a quotation.';

export const navLinks = [
  ['Services', '#services'],
  ['Quotation', '#quotation'],
  ['How it works', '#process'],
  ['Areas', '#areas'],
  ['FAQ', '#faq'],
  ['Blog', 'blog/'],
];

export const estimateChecklist = [
  'Pickup area and destination city',
  'House size or type of items to move',
  'Preferred date and timing',
  'Floor level, lift or access information',
  'Packing, dismantling or special handling needs',
];

export const shiftingOptions = [
  '1BHK household goods',
  '2BHK household goods',
  '3BHK household goods',
  'Independent house',
  'Household goods',
  'Office relocation',
  'Car or bike',
  'Packing and unpacking',
  'Loading and unloading',
  'Storage and warehousing',
  'Something else',
];

// `shifting` is the option preselected in the enquiry form.
export const services = [
  { title: 'Home Shifting Services', image: 'home', shifting: 'Household goods', alt: 'Movers wrapping a dining chair and packing cartons in a living room', text: 'Plan the movement of beds, wardrobes, sofas, appliances, kitchen items, cartons and everyday belongings to your new home.' },
  { title: 'House Shifting Services', image: 'furniture', shifting: 'Household goods', alt: 'Mover wrapping a carved wooden cabinet in protective film', text: 'Discuss your 1BHK, 2BHK, 3BHK or independent-house relocation, including the volume of goods and destination access.' },
  { title: 'Office Relocation', image: 'office', shifting: 'Office relocation', alt: 'Team packing monitors and files in an office', text: 'Organise a move for office furniture, workstations, computers, documents and other business essentials.' },
  { title: 'Local Shifting in Madurai', image: 'local', shifting: 'Household goods', alt: 'Movers loading cartons into a truck on a residential street', text: 'Enquire about moving between neighbourhoods in Madurai. Share both addresses to discuss distance and access requirements.' },
  { title: 'Intercity Packers and Movers', image: 'intercity', shifting: 'Household goods', alt: 'Wrapped appliances and labelled cartons beside a truck', text: 'Discuss household moves from Madurai to Chennai, Coimbatore, Bengaluru, Kerala and other destinations.' },
  { title: 'Car and Bike Transportation', image: 'vehicle', shifting: 'Car or bike', alt: 'Scooter being wrapped and strapped down for transport', text: 'Share your vehicle model, pickup point and delivery location to check suitable transportation arrangements.' },
  { title: 'Packing and Unpacking', image: 'packing', shifting: 'Packing and unpacking', alt: 'Team packing household items in a dining room', text: 'Ask about packing support for fragile kitchenware, electronics, furniture and household items that need careful preparation.' },
  { title: 'Loading and Unloading', image: 'loading', shifting: 'Loading and unloading', alt: 'Movers lowering cartons from a truck onto a trolley', text: 'Discuss the handling support required at pickup and delivery, including floors, stairs and building access.' },
  { title: 'Storage and Warehousing Enquiry', image: 'storage', shifting: 'Storage and warehousing', alt: 'Staff member checking labelled cartons on warehouse shelves', text: 'If your move needs a gap between pickup and delivery, ask the team whether a suitable storage option is available.' },
];

export const quotationFactors = [
  'Quantity and size of household goods',
  'Distance between pickup and delivery',
  'Type and amount of packing materials',
  'Vehicle requirement and route',
  'Floor, lift and access conditions',
  'Extra services requested',
];

export const destinations = ['Chennai', 'Coimbatore', 'Bengaluru', 'Kerala'];

export const steps = [
  { title: 'Start a Conversation', text: `Call or WhatsApp ${business.phone} and tell us you are planning a move.` },
  { title: 'Share Both Locations', text: 'Provide the pickup area, destination and preferred moving date.' },
  { title: 'Describe Your Items', text: 'Mention your house size, larger furniture, fragile goods and special needs.' },
  { title: 'Review the Estimate', text: 'Discuss service inclusions, charges and availability before confirming.' },
];

// The source PDF did not list areas. Confirm these before going live.
export const areas = [
  'Anna Nagar', 'KK Nagar', 'Tallakulam', 'Goripalayam', 'Narimedu', 'Sellur',
  'Simmakkal', 'Arappalayam', 'SS Colony', 'Ellis Nagar', 'Kalavasal', 'Bypass Road',
  'Palanganatham', 'Pasumalai', 'Thiruparankundram', 'Thirunagar', 'Villapuram', 'Avaniyapuram',
  'Jaihindpuram', 'Mattuthavani', 'Othakadai', 'Iyer Bungalow', 'Kochadai', 'Vilangudi',
];

export const faqs = [
  { q: 'How can I get a quotation from packers and movers in Madurai?', a: `Call ${business.phone} or use the enquiry form. Share your pickup and delivery locations, house size, moving date and any special packing or handling requirements.` },
  { q: 'How much does house shifting cost in Madurai?', a: 'The estimate depends on the quantity of goods, distance, packing needs, vehicle requirement, building access and additional services. Contact the team with your details for a quotation.' },
  { q: 'Do you take 1BHK, 2BHK and 3BHK shifting enquiries?', a: 'You can enquire about 1BHK, 2BHK, 3BHK and independent-house moves. Share the approximate item quantity and route so the requirements can be assessed.' },
  { q: 'Can I enquire about local shifting within Madurai?', a: 'Yes. Share your current locality and destination locality to discuss a local shifting requirement and check availability.' },
  { q: 'Can I move household goods from Madurai to Chennai or Coimbatore?', a: 'You can enquire about intercity relocation to Chennai, Coimbatore, Bengaluru, Kerala and other destinations. The route, goods and preferred date will help with the estimate.' },
  { q: 'Do packers and movers provide packing materials?', a: 'Packing material requirements depend on the items and service selected. Ask for the packing materials and related charges to be clearly listed in your quotation.' },
  { q: 'Can I transport my car or bike from Madurai?', a: 'Share the vehicle type, pickup and destination locations to check the available transportation arrangements and quotation.' },
  { q: 'What should I check before confirming a moving company?', a: 'Review the written quotation, service inclusions, packing scope, transportation details, delivery expectations, payment terms and any additional charges before confirming.' },
];
