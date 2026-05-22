import React from 'react';

const pizzas = [
  { id: 1, name: 'Margherita', price: '$12', image: 'https://images.pexels.com/photos/9978408/pexels-photo-9978408.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200' },
  { id: 2, name: 'Pepperoni', price: '$15', image: 'https://images.pexels.com/photos/35760011/pexels-photo-35760011.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200' },
  { id: 3, name: 'Veggie Supreme', price: '$14', image: 'https://images.pexels.com/photos/28297956/pexels-photo-28297956.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200' },
];

export const Menu: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Our Menu</h1>
      <div className="grid gap-6">
        {pizzas.map((pizza) => (
          <div key={pizza.id} className="bg-white rounded-lg shadow overflow-hidden">
            <img src={pizza.image} alt={pizza.name} className="w-full h-40 object-cover" />
            <div className="p-4 flex justify-between items-center">
              <h2 className="text-lg font-semibold">{pizza.name}</h2>
              <span className="text-orange-600 font-bold">{pizza.price}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
