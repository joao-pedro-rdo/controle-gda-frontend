import { useState, useEffect } from 'react';
import client from '../services/client';
import { last24Hours } from '../utils/dates';

export const useReport = () => {
  const [dateRange, setDateRange] = useState(null);
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReport = async ({ startDate, endDate, startTime, endTime }) => {
    setIsLoading(true);
    setError(null);

    try {
      // Combinar data e hora para criar ISO string
      const initialDateTime = new Date(`${startDate}T${startTime}:00`);
      const finalDateTime = new Date(`${endDate}T${endTime}:00`);

      const response = await client.post('/entries/byDate', {
        initialDate: initialDateTime.toISOString(),
        finalDate: finalDateTime.toISOString(),
      });

      setReport(response.data);
      setDateRange({ startDate, endDate, startTime, endTime });
    } catch (err) {
      console.error('Erro ao buscar registros:', err);
      setError(err.message || 'Erro ao buscar dados');
      setReport([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateRangeChange = (range) => {
    fetchReport(range);
  };

  // Carregar automaticamente as últimas 24 horas ao montar o componente
  useEffect(() => {
    const defaultRange = last24Hours();
    fetchReport(defaultRange);
  }, []); // Array vazio = executa apenas uma vez ao montar

  return {
    dateRange,
    report,
    isLoading,
    error,
    handleDateRangeChange,
    refetch: () => dateRange && fetchReport(dateRange),
  };
};
