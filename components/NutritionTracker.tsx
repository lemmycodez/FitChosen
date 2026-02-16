import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Coffee, 
  Utensils, 
  Moon, 
  Apple,
  Beef,
  Egg,
  Milk,
  BarChart3,
  Droplets,
  Flame
} from 'lucide-react';

interface MealEntry {
  id: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
}

interface DailyTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
}

const NutritionTracker: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [waterIntake, setWaterIntake] = useState(0);
  const [newMeal, setNewMeal] = useState({
    name: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });

  const mealIcons = {
    breakfast: Coffee,
    lunch: Utensils,
    dinner: Moon,
    snack: Apple
  };

  useEffect(() => {
    fetchMeals();
  }, [selectedDate]);

  const fetchMeals = () => {
    // Mock data for now
    const mockMeals: MealEntry[] = [
      {
        id: '1',
        mealType: 'breakfast',
        name: 'Oatmeal with Berries',
        calories: 350,
        protein: 12,
        carbs: 55,
        fat: 8,
        time: '08:30'
      },
      {
        id: '2',
        mealType: 'lunch',
        name: 'Grilled Chicken Salad',
        calories: 450,
        protein: 35,
        carbs: 20,
        fat: 15,
        time: '12:30'
      },
      {
        id: '3',
        mealType: 'snack',
        name: 'Protein Shake',
        calories: 200,
        protein: 25,
        carbs: 10,
        fat: 5,
        time: '16:00'
      },
      {
        id: '4',
        mealType: 'dinner',
        name: 'Salmon with Vegetables',
        calories: 550,
        protein: 40,
        carbs: 25,
        fat: 22,
        time: '19:30'
      }
    ];

    setMeals(mockMeals);
  };

  const handleAddMeal = () => {
    const meal: MealEntry = {
      id: Date.now().toString(),
      mealType: selectedMealType,
      ...newMeal,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setMeals([...meals, meal]);
    setShowAddModal(false);
    setNewMeal({ name: '', calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const handleDeleteMeal = (id: string) => {
    setMeals(meals.filter(m => m.id !== id));
  };

  const calculateTotals = (): DailyTotals => {
    return meals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
      water: waterIntake
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, water: waterIntake });
  };

  const totals = calculateTotals();
  const dailyGoals = {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fat: 55,
    water: 8
  };

  const getMealsByType = (type: string) => {
    return meals.filter(m => m.mealType === type);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="lg:ml-20">
        {/* Header */}
        <div className="bg-slate-800/50 border-b border-slate-700 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Nutrition Tracker</h1>
              <p className="text-slate-400 mt-1">Track your daily nutrition and water intake</p>
            </div>
            <div className="flex gap-3">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-slate-800 border border-slate-700 px-4 py-3 rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Nutrition Content */}
        <div className="p-6">
          {/* Daily Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <SummaryCard
              icon={Flame}
              label="Calories"
              value={totals.calories}
              target={dailyGoals.calories}
              unit="kcal"
              color="orange"
            />
            <SummaryCard
              icon={Beef}
              label="Protein"
              value={totals.protein}
              target={dailyGoals.protein}
              unit="g"
              color="green"
            />
            <SummaryCard
              icon={Apple}
              label="Carbs"
              value={totals.carbs}
              target={dailyGoals.carbs}
              unit="g"
              color="blue"
            />
            <SummaryCard
              icon={Milk}
              label="Fat"
              value={totals.fat}
              target={dailyGoals.fat}
              unit="g"
              color="yellow"
            />
            <SummaryCard
              icon={Droplets}
              label="Water"
              value={waterIntake}
              target={dailyGoals.water}
              unit="cups"
              color="emerald"
              onClick={() => setWaterIntake(Math.min(waterIntake + 1, dailyGoals.water))}
            />
          </div>

          {/* Meals Grid */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Breakfast */}
            <MealSection
              title="Breakfast"
              icon={Coffee}
              color="orange"
              meals={getMealsByType('breakfast')}
              onAdd={() => {
                setSelectedMealType('breakfast');
                setShowAddModal(true);
              }}
              onDelete={handleDeleteMeal}
            />

            {/* Lunch */}
            <MealSection
              title="Lunch"
              icon={Utensils}
              color="green"
              meals={getMealsByType('lunch')}
              onAdd={() => {
                setSelectedMealType('lunch');
                setShowAddModal(true);
              }}
              onDelete={handleDeleteMeal}
            />

            {/* Dinner */}
            <MealSection
              title="Dinner"
              icon={Moon}
              color="purple"
              meals={getMealsByType('dinner')}
              onAdd={() => {
                setSelectedMealType('dinner');
                setShowAddModal(true);
              }}
              onDelete={handleDeleteMeal}
            />

            {/* Snacks */}
            <MealSection
              title="Snacks"
              icon={Apple}
              color="yellow"
              meals={getMealsByType('snack')}
              onAdd={() => {
                setSelectedMealType('snack');
                setShowAddModal(true);
              }}
              onDelete={handleDeleteMeal}
            />
          </div>

          {/* Macronutrient Breakdown */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-6">Macronutrient Breakdown</h2>
            <div className="space-y-4">
              <MacroBar
                label="Protein"
                value={totals.protein}
                target={dailyGoals.protein}
                color="green"
              />
              <MacroBar
                label="Carbs"
                value={totals.carbs}
                target={dailyGoals.carbs}
                color="blue"
              />
              <MacroBar
                label="Fat"
                value={totals.fat}
                target={dailyGoals.fat}
                color="yellow"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Add Meal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-slate-700">
              <h3 className="text-xl font-bold capitalize">Add {selectedMealType}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Food Name</label>
                <input
                  type="text"
                  placeholder="e.g., Grilled Chicken"
                  value={newMeal.name}
                  onChange={(e) => setNewMeal({ ...newMeal, name: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Calories</label>
                  <input
                    type="number"
                    value={newMeal.calories}
                    onChange={(e) => setNewMeal({ ...newMeal, calories: parseInt(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Protein (g)</label>
                  <input
                    type="number"
                    value={newMeal.protein}
                    onChange={(e) => setNewMeal({ ...newMeal, protein: parseInt(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Carbs (g)</label>
                  <input
                    type="number"
                    value={newMeal.carbs}
                    onChange={(e) => setNewMeal({ ...newMeal, carbs: parseInt(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Fat (g)</label>
                  <input
                    type="number"
                    value={newMeal.fat}
                    onChange={(e) => setNewMeal({ ...newMeal, fat: parseInt(e.target.value) })}
                    className="w-full bg-slate-700 border border-slate-600 px-4 py-3 rounded-xl"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-700 flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-3 border border-slate-700 rounded-xl font-medium hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMeal}
                className="bg-emerald-500 text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-colors"
              >
                Add Meal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Components
const SummaryCard: React.FC<{ 
  icon: any; 
  label: string; 
  value: number; 
  target: number; 
  unit: string;
  color: string;
  onClick?: () => void;
}> = ({ icon: Icon, label, value, target, unit, color, onClick }) => {
  const percentage = Math.min((value / target) * 100, 100);
  const colors = {
    orange: 'bg-orange-500',
    green: 'bg-emerald-500',
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
    emerald: 'bg-emerald-500',
    purple: 'bg-purple-500'
  };

  return (
    <div 
      className={`bg-slate-800 border border-slate-700 rounded-2xl p-4 ${onClick ? 'cursor-pointer hover:border-emerald-500' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon size={18} className="text-slate-400" />
        <span className="text-sm text-slate-400">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value} <span className="text-sm text-slate-400">{unit}</span></p>
      <p className="text-xs text-slate-500">Target: {target}{unit}</p>
      <div className="mt-2 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colors[color]} rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const MealSection: React.FC<{
  title: string;
  icon: any;
  color: string;
  meals: MealEntry[];
  onAdd: () => void;
  onDelete: (id: string) => void;
}> = ({ title, icon: Icon, color, meals, onAdd, onDelete }) => {
  const colors = {
    orange: 'bg-orange-500/20 text-orange-500',
    green: 'bg-emerald-500/20 text-emerald-500',
    purple: 'bg-purple-500/20 text-purple-500',
    yellow: 'bg-yellow-500/20 text-yellow-500'
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center`}>
            <Icon size={18} />
          </div>
          <h3 className="font-bold">{title}</h3>
        </div>
        <button
          onClick={onAdd}
          className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
        >
          <Plus size={18} className="text-emerald-500" />
        </button>
      </div>

      {meals.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">No meals logged</p>
      ) : (
        <div className="space-y-3">
          {meals.map((meal) => (
            <div key={meal.id} className="bg-slate-700/30 rounded-lg p-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-sm">{meal.name}</p>
                  <p className="text-xs text-slate-400">{meal.time}</p>
                </div>
                <button
                  onClick={() => onDelete(meal.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex gap-3 mt-2 text-xs">
                <span className="text-orange-500">{meal.calories} cal</span>
                <span className="text-emerald-500">{meal.protein}g protein</span>
                <span className="text-blue-500">{meal.carbs}g carbs</span>
                <span className="text-yellow-500">{meal.fat}g fat</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MacroBar: React.FC<{ label: string; value: number; target: number; color: string }> = 
  ({ label, value, target, color }) => {
    const percentage = Math.min((value / target) * 100, 100);
    const colors = {
      green: 'bg-emerald-500',
      blue: 'bg-blue-500',
      yellow: 'bg-yellow-500'
    };

    return (
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">{label}</span>
          <span className="font-medium">{value}g / {target}g</span>
        </div>
        <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className={`h-full ${colors[color]} rounded-full`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

export default NutritionTracker;