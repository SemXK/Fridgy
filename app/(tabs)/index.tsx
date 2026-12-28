/* eslint-disable react-hooks/exhaustive-deps */
import ProductMiniCard from '@/components/details/detailCards/ProductMiniCard';
import ProductTypeMiniCard from '@/components/details/ProductTypeMiniCard';
import HomePageHeader from '@/components/headers/HomePageHeader';
import ThemedFormField from '@/components/inputs/CustomFormField';
import ThemedText from '@/components/ui/ThemedText';
import { Discount, Product, ProductListHomePageResponse, ProductType } from '@/constants/interfaces/productInterface';
import { primaryColor } from '@/constants/theme';
import { ProductController } from '@/controllers/ProductController';

import { styleShadows } from '@/constants/styles/style-shadows';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserContext } from '../_layout';


interface HomePageSection {
  key: string;
  loading: boolean;
  title?: string;
  data: Product[] | ProductType[] | Discount[];
  renderCard: (item: any) => React.JSX.Element;
  height?: number;
  width?: number;
}

const HomePage = () => {

  // * Context
  const { user } = useContext(UserContext);

  // * Display State
  const [showSnackbar, setShowSnackbar] = useState<boolean>(false);
  const itemsListRef = useRef<FlatList<any> | null>(null);
  
  // * Variables State
  const [popularProductList, setPopularProductList] = useState<Product[]>([])
  const [latestProductList, setLatestProductList] = useState<Product[]>([])

  const [productTypeList, setProductTypeList] = useState<ProductType[]>([])
  const [filter, setFilter] = useState<string>("");
  const [filterLoading, setFilterLoading] = useState<boolean>(false)
  const [pageNumber, setPageNumber] = useState<number>(0)

  // * lifecycle
  useFocusEffect(
    useCallback(() => {
      setPageNumber(0)
      getProductTypes()
      getShopItems()
    }, [])
  );
  useEffect(() => {
    const handler = setTimeout(() => {
      getShopItems();
    }, 1000);
    return () => clearTimeout(handler);
  }, [filter]);

  // * API calls
  const getShopItems = async () => {
    // setFilterLoading(true)
    await ProductController
      .getShopProducts({textQuery: filter, pageNumber})
      .then((res) => {
        const response = res as ProductListHomePageResponse
        setPopularProductList(prev => [...prev, ...response.popularProducts.data])
        setLatestProductList(prev => [...prev, ...response.latestProducts.data])

      })
      .catch(e => {
        setShowSnackbar(true)
      })
      .finally(() => {
        setFilterLoading(false)
      })
  }
  const getProductTypes = async () => {
    await ProductController
      .getProductTypes()
      .then((res) => {
        setProductTypeList(res as ProductType[])
      })
      .catch(e => {
        setShowSnackbar(e.message)
      })
  }

  // * Press Functions
  const popularProductPress = (product: Product) => {
    router.push({
      pathname: '/(tabs)/(product-tab)',
      params: {
        productId: String(product.id),
      },
    });
  };  
  const discountPress = (discount: Discount) => {}
  const productTypePress = (productType: ProductType) => {}
  const loadItemsOnListScroll = (scrollY: number) => {
    // console.log(itemsListRef.current, scrollY)
  } 
  // * Sections
  const sections: HomePageSection[] = [
    {
      key: "categories",
      loading: false,
      data: productTypeList,
      renderCard: (item: ProductType) => (
        <ProductTypeMiniCard
          onPress={() => productTypePress(item)}
          item={item}
        />
      )
    },
    // {
    //   key: "discounts",
    //   loading: false,
    //   title: `Offerte e Sconti: ${ process.env.EXPO_PUBLIC_PROD_MODE}`,
    //   height: 200,
    //   width: 200,
    //   data: discountList,
    //   renderCard: (item: Discount) => (
    //     <DiscountMiniCard

    //       onPress={() => discountPress(item)}
    //       item={item}
    //     />
    //   )
    // },    
    {
      key: "latest",
      title: "Ultime Uscite",
      loading: filterLoading,
      height: 200,
      width: 200,
      data: latestProductList,
      renderCard: (item: Product) => (
        <ProductMiniCard
          likable
          addableToCart
          onPress={() => popularProductPress(item)}
          product={item}
        />
      )
    },
    {
      key: "popular",
      loading: filterLoading,
      title: "Prodotti Popolari",
      height: 200,
      width: 200,
      data: popularProductList,
      renderCard: (item: Product) => (
        <ProductMiniCard
          likable
          addableToCart
          onPress={() => popularProductPress(item)}
          product={item}
        />
      )
    },
  ];

  // * Display
  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        style={{ flex: 1,  }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      >
      {/* * Auth Header */}
      <HomePageHeader />

      {/* Filter */}
      <View className="p-4 ">
        <ThemedFormField
          value={filter}
          setValue={setFilter}
          label="Cerca..."
        />
      </View>

      {/* Discount  */}
      {/* <Onboarding
        className="h-1/4"
        pages={[
          {
            backgroundColor: "transparent",
            image: (
              <View
                style={{
                  height: 20,   // 25% screen height
                  width: width,            // full width
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Image
                  resizeMode="contain"
                  style={{
                    height: "100%",
                    width: "100%",
                  }}
                  source={require("../../assets/images/foodImages/butter.png")}
                />
              </View>
            ),
            title: "Onboarding",
            subtitle: "Done with React Native Onboarding Swiper",
          },
        ]}
      /> */}

      {/* * Lista di liste  */}
      <FlatList
        data={sections}
        keyExtractor={(item) => item.key}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40, gap:20 }}
        
        renderItem={({ item }) => (
          <View >
            <ThemedText
              darkModeDisabled
              font='Nunito-Bold'
              textStyle="text-primary-500 text-2xl p-4"
              label={item.title || ""}
            />
          {
          item.loading ? 
              <View className="w-full flex flex-row justify-center">
                <ActivityIndicator animating size={24} color={primaryColor[500]} />
              </View>
              :
              <FlatList
                ref={itemsListRef}
                data={item.data as any} 
                horizontal
                initialNumToRender={5}
                maxToRenderPerBatch={5}
                windowSize={3}
                scrollEventThrottle={16}
                onEndReached={() => {
                  setPageNumber(prev => prev + 1)
                }}
                onScroll={({ nativeEvent }) => {
                  const scrollY = nativeEvent.contentOffset.y;
                  loadItemsOnListScroll(scrollY)
                }}
                removeClippedSubviews={true}
                keyExtractor={(product) => String(product.id)}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: 12,
                  gap: 8,
                }}
                renderItem={({ item: product }) => (
                  <View
                    style={{
                      marginBottom: 5,
                      width: item.width,
                      height: item.height,
                      backgroundColor: "white",
                      borderRadius: 12,
                      marginRight: 8,
                      ...styleShadows.shadow
                    }}
                  >
                    {item.renderCard(product)}
                  </View>
                )}
              />
            }

          </View>
  
        )}
      />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

}

export default HomePage 