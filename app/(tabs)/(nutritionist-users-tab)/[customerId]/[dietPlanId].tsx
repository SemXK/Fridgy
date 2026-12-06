import MealForm from '@/components/forms/MealForm';
import BackButtonHeader from '@/components/headers/BackButtonHeader';
import PrimaryButton from '@/components/pressable/PrimaryButton';
import DietAgendaComponent from '@/components/thirdParty/DietAgendaComponent';
import BottomSheetComponent from '@/components/ui/BottomSheet';
import { Meal } from '@/constants/interfaces/nutritionist';
import { DailyMealsPayload } from '@/constants/interfaces/requestPayloads/nutritionistPayloads';
import { NutritionistController } from '@/controllers/NutritionistController';
import { useLocalSearchParams } from 'expo-router';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';



const DietPlanDetail = () => {
  // ? Params
  const { customerId, dietPlanId } = useLocalSearchParams<{
    customerId: string
    dietPlanId: string
  }>()

  // * States
  const [mealList, setMealList] = useState<Meal[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [showNewMeal, setShowNewMeal] = useState<boolean>(false)
  const [dayOfWeek, setDayOfWeek] = useState<number>( moment().get("D"))

  // $ functions
  /*
    Gets all meals in the given day. If the day is missing, uses the previous one
  */
  const handleChangeDay = async(givenDay?: number) => {
    setLoading(true)
    if(givenDay === undefined) {
      givenDay = dayOfWeek
    }
    const payload: DailyMealsPayload = {
      secondUserId: Number(customerId),
      dietId: Number(dietPlanId),
      dayOfWeek: givenDay as number
    }
    await NutritionistController.getDayMeal(payload)
      .then((res) => {
        setMealList(res as Meal[])
      })
      .finally(() => {
        setLoading(false)
        setDayOfWeek(givenDay as number)

      })
  }
  const handleSubmit = () => {
    setShowNewMeal(false)
    handleChangeDay(dayOfWeek)
  }

  // £ Effects
  useEffect(() => {
    handleChangeDay(dayOfWeek)
  }, [])

  return (
    <SafeAreaView className="h-screen gap-4">
      <BackButtonHeader />

      {/* Actions */}
      <PrimaryButton 
        buttonText='Aggiungi Pasto'
        onPress={() => setShowNewMeal(true)}
      />

      <DietAgendaComponent 
        mealList={mealList}
        onDayChange={handleChangeDay} 
        onEmptyListPress={() => setShowNewMeal(true)}
        loading={loading} 
      />

    {/* BottomSheet */}
    {
      showNewMeal && 
      <BottomSheetComponent
        height={.8}
        onClose={() => setShowNewMeal(false)}
        ShownComponent={() => { 
        return (
          <MealForm 
            onSubmit={handleSubmit} 
            dietPlanId={Number(dietPlanId)}
            dayOfWeek={dayOfWeek}
          />
        )
      }}
      />
    }

    </SafeAreaView>
  )
}

export default DietPlanDetail
