import { DietDetail, Meal, NutritionistLinkCode } from "@/constants/interfaces/nutritionist";
import { CustomertPivot } from "@/constants/interfaces/pivots";
import { CreateDietPlanInterface, CreateMealPayload, DailyMealsPayload } from "@/constants/interfaces/requestPayloads/nutritionistPayloads";
import { FitnessStat, User } from "@/constants/interfaces/usersInterface";
import { AxiosError, AxiosResponse } from "axios";
import { Controller } from "./Controller";

export abstract class NutritionistController extends Controller {
  static createInviteCode = async (): Promise<NutritionistLinkCode | AxiosError> => {
    return await this.authenticatedGetCall("nutritionist/create-invite-code").then((res: AxiosResponse<NutritionistLinkCode>) => {
      if (res.status === 200) {
        const linkCode: NutritionistLinkCode = (res as AxiosResponse).data;
        return linkCode;
      }
      return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * get current nutritionist's clients
   * @returns list of users
   */
  static getCustomerList = async (): Promise<User[] | AxiosError> => {
    return await this.authenticatedGetCall("nutritionist/get-client-list").then((res: AxiosResponse<NutritionistLinkCode>) => {
      if (res.status === 200) {
        const linkCode: User[] = (res as AxiosResponse).data;
        return linkCode;
      }
      return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  static getCustomerDetail = async (customerId: string): Promise<CustomertPivot<User> | AxiosError> => {
    return await this.authenticatedGetCall(`nutritionist/get-client-detail/${customerId}`)
      .then((res: AxiosResponse<CustomertPivot<User>>) => {
        if (res.status === 200) {
          const customerDetail: CustomertPivot<User> = (res as AxiosResponse).data;
          return customerDetail;
        }
        return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  static getDietList = async (secondUserId: number): Promise<DietDetail[] | AxiosError> => {
    return await this.authenticatedPostCall(`diet-plans/get-diet-list`, {secondUserId})
      .then((res: AxiosResponse<DietDetail[]>) => {
        if (res.status === 200) {
          const customerDetail: DietDetail[] = (res as AxiosResponse).data;
          return customerDetail;
        }
        return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  static createDietPlan = async (payload: CreateDietPlanInterface): Promise<boolean | AxiosError> => {
    return await this.authenticatedPostCall(`nutritionist/create-diet-plan`, payload)
      .then((res: AxiosResponse<boolean>) => {
        if (res.status === 200) {
          return true
        }
        return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * Returns the meals assigned to a day of the week
   */
  static getDayMeal= async (payload: DailyMealsPayload): Promise<Meal[] | AxiosError> => {
    return await this.authenticatedPostCall(`diet-plans/get-meals-by-day`, payload)
      .then((res: AxiosResponse<Meal[]>) => {
        if (res.status === 200) {
          return res.data
        }
        return new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * 
   * @param payload an object with necessary ID to create the meal for a given dietPlan
   * @returns result of the creation API process
   */
  static createMeal = async (payload: CreateMealPayload): Promise<boolean> => {
    return await this.authenticatedPostCall(`nutritionist/create-meal`, payload)
      .then((res: AxiosResponse<boolean>) => {
        if (res.status === 200) {
          return true
        }
        throw new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * 
   * @param mealId the id of the meal to delete
   * @returns a message that describes the status of the deletion, that converts toa  boolean if the status is 200
   */
  static deleteMeal = async (mealId:number): Promise<boolean> => {
    return await this.authenticatedDeleteCall(`nutritionist/delete-meal/${mealId}`)
      .then((res: AxiosResponse<boolean>) => {
        if (res.status === 200) {
          return true
        }
        throw new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * 
   * @param mealId the id of the meal to delete
   * @returns a message that describes the status of the deletion, that converts toa  boolean if the status is 200
   */
  static publishDiet = async (dietFields: DietDetail): Promise<boolean> => {
    return await this.authenticatedPostCall(`nutritionist/edit-diet`, {...dietFields})
      .then((res: AxiosResponse<boolean>) => {
        if (res.status === 200) {
          return true
        }
        throw new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * 
   * @param customerId the id of the customer to check the stats
   * @returns the last fitness stats the user registered
   */
  static getLastFitnessStat = async (customerId: number): Promise<FitnessStat> => {
    return await this.authenticatedGetCall(`nutritionist/customer-last-stats/${customerId}`)
      .then((res: AxiosResponse<{fitnessStat: FitnessStat}>) => {
        if (res.status === 200) {
          return res.data.fitnessStat
        }
        throw new AxiosError("Unexpected response status: " + res.status);
    });
  };
  /**
   * Save stat and trigger the websocekt for current customer
   */
  static saveNewFitnessStat = async (newStat: Partial<FitnessStat>): Promise<boolean> => {
    return await this.authenticatedPostCall(`nutritionist/create-fitness-stat`, newStat)
      .then((res: AxiosResponse<FitnessStat>) => {
        if (res.status === 200) {
          return true
        }
        throw new AxiosError("Unexpected response status: " + res.status);
    });
  };
}