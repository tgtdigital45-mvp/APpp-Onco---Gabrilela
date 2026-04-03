import React from 'react';
import { View, Modal, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AppText } from '../../../components/AppText';
import { AppButton } from '../../../components/AppButton';
import { tokens } from '../../../theme/tokens';

interface CalendarFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onDayPress: (day: any) => void;
  markedDates: any;
  onApply: () => void;
}

export const CalendarFilterModal = ({
  visible,
  onClose,
  onDayPress,
  markedDates,
  onApply
}: CalendarFilterModalProps) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: tokens.colors.background, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24 }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: tokens.colors.border, alignSelf: "center", marginBottom: 24 }} />
          
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <AppText variant="subtitle" weight="bold">Filtrar por Período</AppText>
            <TouchableOpacity onPress={onClose}>
              <AppText color="primary" weight="bold">Fechar</AppText>
            </TouchableOpacity>
          </View>

          <Calendar
            onDayPress={onDayPress}
            markedDates={markedDates}
            markingType={'period'}
            theme={{
              calendarBackground: tokens.colors.background,
              textSectionTitleColor: tokens.colors.text.muted,
              selectedDayBackgroundColor: tokens.colors.primary,
              selectedDayTextColor: '#ffffff',
              todayTextColor: tokens.colors.primary,
              dayTextColor: tokens.colors.text.primary,
              textDisabledColor: tokens.colors.border,
              dotColor: tokens.colors.primary,
              selectedDotColor: '#ffffff',
              arrowColor: tokens.colors.primary,
              monthTextColor: tokens.colors.text.primary,
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: 'bold',
              textDayFontSize: 14,
              textMonthFontSize: 16,
              textDayHeaderFontSize: 12
            }}
            style={{
              borderRadius: 16,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: tokens.colors.border
            }}
          />

          <AppButton 
            title={Object.keys(markedDates).length > 0 ? "Aplicar Filtro" : "Ver Todos"} 
            onPress={onApply} 
          />
        </View>
      </View>
    </Modal>
  );
};
