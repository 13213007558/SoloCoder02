  const handleSearch = () => {
    setLoading(true)
    setTimeout(() => {
      const filtered = getFilteredUsers()
      const total = filtered.length
      setPagination(prev => ({
        ...prev,
        current: 1,
        total
      }))
      setLoading(false)
    }, 300)
  }
