import { Image } from "expo-image";
import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { getCourseOverview, type GetCourseOverviewOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { fonts, hairline, useThemeColors } from "@/lib/theme";

type Course = GetCourseOverviewOutput;
type CourseModule = Course["modules"][number];
type Failure = "unavailable" | "failed";

// 97 -> "R$ 97,00", grouped as people say it; no Intl so every phone prints the same.
function reais(value: number) {
  const [whole = "0", cents = "00"] = value.toFixed(2).split(".");
  return `R$ ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${cents}`;
}

function ModuleRow({ item, last }: { item: CourseModule; last: boolean }) {
  const c = useThemeColors();
  return (
    <View className="flex-row gap-inset px-margin">
      <Text
        accessibilityLabel={`Módulo ${item.position}`}
        style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, width: 44, color: c.primary, fontVariant: ["tabular-nums"] }}
      >
        {String(item.position).padStart(2, "0")}
      </Text>
      <View
        className="flex-1 gap-inline py-item"
        style={last ? undefined : { borderBottomWidth: hairline, borderBottomColor: c.border }}
      >
        <Text className="text-foreground" style={{ fontFamily: fonts.textBold, fontSize: 17, lineHeight: 22 }}>
          {item.title}
        </Text>
        {item.description ? (
          <Text className="text-muted-foreground" style={{ fontFamily: fonts.text, fontSize: 15, lineHeight: 21 }}>
            {item.description}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function Skeleton({ top }: { top: number }) {
  return (
    <View className="flex-1 bg-background" accessibilityLabel="Carregando o treinamento">
      <View className="w-full bg-muted" style={{ aspectRatio: 1672 / 941, marginTop: top }} />
      <View className="gap-item px-margin pt-group">
        <View className="h-[44px] w-3/4 rounded-control bg-muted" />
        <View className="h-[20px] w-full rounded-control bg-muted" />
        <View className="h-[20px] w-2/3 rounded-control bg-muted" />
        <View className="mt-group h-[56px] w-full rounded-control bg-muted" />
        <View className="h-[56px] w-full rounded-control bg-muted" />
        <View className="h-[56px] w-full rounded-control bg-muted" />
      </View>
    </View>
  );
}

export default function TrainingScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [course, setCourse] = useState<Course | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setCourse(await getCourseOverview());
      setFailure(null);
    } catch (error) {
      setFailure(error instanceof BackendUnavailableError ? "unavailable" : "failed");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  if (!course && failure) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-margin">
        <Text className="text-center text-foreground" style={{ fontFamily: fonts.textBold, fontSize: 22, lineHeight: 28 }}>
          {failure === "unavailable" ? "Treinamento indisponível nesta visualização" : "Não foi possível carregar o treinamento"}
        </Text>
        <Text className="text-center text-muted-foreground" style={{ fontFamily: fonts.text, fontSize: 15, lineHeight: 21 }}>
          {failure === "unavailable" ? "O conteúdo aparece quando o aplicativo está ligado ao site." : "Confira sua conexão e tente de novo."}
        </Text>
        {failure === "failed" ? (
          <Button
            className="mt-item"
            onPress={() => {
              setFailure(null);
              void load();
            }}
          >
            Tentar de novo
          </Button>
        ) : null}
      </View>
    );
  }

  if (!course) return <Skeleton top={insets.top} />;

  const [name = course.title, slogan] = course.title.split(" — ");

  return (
    <FlatList
      className="flex-1 bg-background"
      data={course.modules}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => <ModuleRow item={item} last={index === course.modules.length - 1} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.primary} />}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 48, ...readable }}
      ListHeaderComponent={
        <View>
          {course.coverUrl ? (
            <Image
              source={{ uri: course.coverUrl }}
              accessibilityLabel={`Capa do treinamento ${course.title}`}
              contentFit="cover"
              transition={200}
              style={{ width: "100%", aspectRatio: 1672 / 941, backgroundColor: c.muted }}
            />
          ) : null}
          <View className="gap-stack px-margin pt-group">
            <Text
              accessibilityRole="header"
              className="text-foreground"
              style={{ fontFamily: fonts.display, fontSize: 52, lineHeight: 56, letterSpacing: -0.5 }}
            >
              {name}
            </Text>
            {slogan ? (
              <Text className="text-primary" style={{ fontFamily: fonts.displayMedium, fontSize: 22, lineHeight: 28, letterSpacing: 1.5 }}>
                {slogan}
              </Text>
            ) : null}
            <Text className="pt-inline text-foreground" style={{ fontFamily: fonts.text, fontSize: 17, lineHeight: 24 }}>
              {course.description}
            </Text>
          </View>
          <Text
            accessibilityRole="header"
            className="px-margin pb-item pt-pause text-foreground"
            style={{ fontFamily: fonts.displayMedium, fontSize: 28, lineHeight: 34 }}
          >
            O que você aprende
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text className="px-margin text-muted-foreground" style={{ fontFamily: fonts.text, fontSize: 15, lineHeight: 21 }}>
          Os módulos aparecem aqui assim que forem publicados.
        </Text>
      }
      ListFooterComponent={
        <View className="flex-row items-baseline justify-between px-margin pt-pause">
          <Text className="text-muted-foreground" style={{ fontFamily: fonts.text, fontSize: 15, lineHeight: 21 }}>
            Treinamento completo
          </Text>
          <Text className="text-foreground" style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, fontVariant: ["tabular-nums"] }}>
            {reais(course.price)}
          </Text>
        </View>
      }
    />
  );
}
