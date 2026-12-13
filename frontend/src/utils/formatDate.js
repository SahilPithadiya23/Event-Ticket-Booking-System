export const formatEventDate = (dateTime) => {
  if (!dateTime) {
    return {
      day: '--',
      month: 'TBA',
      dateTime: 'Date to be announced',
    };
  }

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) {
    return {
      day: '--',
      month: 'TBA',
      dateTime: 'Invalid date',
    };
  }

  return {
    day: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    dateTime: new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date),
  };
};

export const formatPrice = (price) => {
  if (price === undefined || price === null) {
    return 'Price unavailable';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
};