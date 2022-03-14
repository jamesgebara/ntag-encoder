while True:
	hex = input("Enter Hex: ")
	output = ""
	x = 0
	y = 2
	while y <= len(hex) + 2:
		output += hex[x:y] + " "
		x +=2
		y +=2
	print(output)		
