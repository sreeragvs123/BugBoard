// Turns an Axios error into a message the UI can show
export const getErrorMessage = (err) => {
  const data = err.response?.data;
  if (data?.details?.length) {
    return data.details.map((d) => `${d.field}: ${d.message}`).join(', ');
  }
  return data?.message || err.message || 'Something went wrong';
};