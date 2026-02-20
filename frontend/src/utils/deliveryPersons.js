export const deliveryPersons = [
  'Rahul Kumar',
  'Priya Sharma',
  'Amit Singh',
  'Sneha Patel',
  'Ravi Gupta',
  'Kavya Reddy',
  'Arjun Mehta',
  'Pooja Joshi',
  'Vikram Yadav',
  'Ananya Roy'
];

export const getRandomDeliveryPerson = () => {
  return deliveryPersons[Math.floor(Math.random() * deliveryPersons.length)];
};