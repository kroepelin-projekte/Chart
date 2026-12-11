(function() {
    let divClass = document.getElementsByClassName('chdiv');
    let div = [];
    let min = "";

    // Format numbers in the page language (ILIAS sets <html lang> to the user language),
    // so screen readers read "5.000" / "60,24" correctly in German
    const locale = document.documentElement.lang || undefined;
    const formatNumber = value => parseFloat(value).toLocaleString(locale);

    const chart_divs = Array(document.querySelectorAll('[id^="chart_div_"]'))[0];

    if (chart_divs.length > 0) {
        min = chart_divs[0].id.split('_')[2];
    }
    chart_divs.forEach(div => {
        if (div.id.split('_')[2] < min) {
            min = div.id.split('_')[2];
        }
    });
    let j = min;




    for (let i = 0; i < divClass.length; i++) {

        let title, type, chartId, chartMaxValue, chartDataFormat, chartCurrencySymbol, categoryDiv, datasetDiv,
            datasetCount, datasetValueDiv,
            colorCategoryDiv, colorDatasetDiv, percentDiv, chartDataSet, chartLabels, canVas, dataTable, thisChart,
            optionsPie, optionsHorizontalBar, optionsBar, optionsLine, symbol;


        div[i] = document.getElementById('chart_div_' + j).children;
        title = div[i].chart_title.value;




        type = div[i].chart_type.value;
        chartId = div[i].chart_id.value;
        chartMaxValue = div[i].chart_max_value.value;
        chartDataFormat = div[i].chart_data_format.value;
        chartCurrencySymbol = div[i].chart_currency_symbol.value;

        // Category title
        categoryDiv = div[i].div_title_category.children;
        // Dataset title
        datasetDiv = div[i].div_dataset.children;
        // Dataset value
        datasetValueDiv = div[i].div_value_dataset.children;
        // Category Color
        colorCategoryDiv = div[i].div_color_category.children;
        // Dataset color
        colorDatasetDiv = div[i].div_color_dataset.children;
        // Percent
        percentDiv = div[i].div_percent.children;

        chartDataSet = {label: [], data: [], backgroundColor: [], borderColor: []};
        chartLabels = {labels: [], datasetsTitle: []};

        // If data format is percent
        if (chartDataFormat === "2") {

            for (let k = 0; k < categoryDiv.length; k++) {

                let tmp = {};
                let index = 0;
                for (let n = 0; n < percentDiv.length; n++) {

                    if (percentDiv[n].id.indexOf('category_' + k) > -1) {

                        tmp[index] = percentDiv[n].value;
                    }
                    index += 1;
                }
                chartDataSet.data[k] = tmp;
            }

            symbol = function (value) {
                return formatNumber(value) + ' %';
            };

        } else {

            symbol = function (value) {
                return formatNumber(value) + ' ' + chartCurrencySymbol;
            };
        }

        if (type === 'pie' || type === 'line') {

            for (let k = 0; k < categoryDiv.length; k++) {
                chartLabels.labels[k] = categoryDiv[k].value;
            }

        } else {

            for (let k = 0; k < categoryDiv.length; k++) {
                chartLabels.labels[k] = categoryDiv[k].value;
                chartLabels.datasetsTitle[k] = categoryDiv[k].value; // TODO to delete
            }
        }

        let categoriesColors = [];
        for (let k = 0; k < colorCategoryDiv.length; k++) {
            categoriesColors.push('#' + colorCategoryDiv[k].value);
        }

        // Count of datasets
        datasetCount = getCountDatasets(datasetValueDiv);

        let datasetForChart = [];
        let dataDataset = [];
        for (let n = 0; n < datasetCount; n++) {

            let dataDatasetTmp = [];

            if (chartDataFormat === "1") {

                for (let m = 0; m < datasetValueDiv.length; m++) {
                    const id = datasetValueDiv[m].getAttribute('id');

                    if (id.indexOf('value_dataset_' + (n + 1) + '_') > -1) {
                        dataDatasetTmp.push(parseFloat(String(datasetValueDiv[m].value).replace(',', '.')));
                    }
                }

            } else {

                for (let m = 0; m < percentDiv.length; m++) {
                    const id = percentDiv[m].getAttribute('id');

                    if (id.indexOf('dataset_' + (n + 1) + '_category_') > -1) {
                        dataDatasetTmp.push(parseFloat(String(percentDiv[m].value).replace(',', '.')));
                    }
                }
            }
            dataDataset[n] = dataDatasetTmp;

            if (dataDataset[n] && datasetDiv[n]) { // Prevent JS Error if dataset was deleted
              if (type === 'horizontalBar') {
                  datasetForChart[n] = datasetHorizontalBarChart(datasetDiv[n].value, dataDataset[n], colorDatasetDiv[n].value);
              } else if (type === 'bar') {
                  datasetForChart[n] = datasetVerticalBarChart(datasetDiv[n].value, dataDataset[n], colorDatasetDiv[n].value);
              } else if (type === 'pie') {
                  datasetForChart[n] = datasetPieChart(datasetDiv[n].value, dataDataset[n], categoriesColors)
              } else if (type === 'line') {
                  datasetForChart[n] = datasetLineChart(datasetDiv[n].value, dataDataset[n], colorDatasetDiv[n].value);
              }
            }
        }

        // Accessibility: text alternative for screen readers
        const canvasEl = document.getElementById(chartId);
        // "in <currency symbol>" after the title, only for currency charts
        const unitText = (chartDataFormat !== "2" && chartCurrencySymbol)
            ? [canvasEl.dataset.unitPrefix, chartCurrencySymbol].filter(Boolean).join(' ')
            : '';
        canvasEl.setAttribute('aria-label', buildAriaLabel(
            title, canvasEl.dataset.chartTypeLabel || '', unitText, chartLabels.labels, datasetForChart, symbol
        ));

        canVas = canvasEl.getContext('2d');

        if (type === 'pie') {
            optionsPie = getOptionsPie(symbol, title);
            dataTable = getDataTable(type, chartLabels.labels, datasetForChart, optionsPie);
            thisChart = new Chart(canVas, dataTable);
        } else if (type === 'line') {
            optionsLine = getOptionsLine(symbol, title, chartMaxValue);
            dataTable = getDataTable(type, chartLabels.labels, datasetForChart, optionsLine);
            thisChart = new Chart(canVas, dataTable);
        } else if (type === 'bar') {
            optionsBar = getOptionsVerticalBar(symbol, title, chartMaxValue);
            dataTable = getDataTable(type, chartLabels.labels, datasetForChart, optionsBar);
            thisChart = new Chart(canVas, dataTable);
        } else if (type === 'horizontalBar') {
            optionsHorizontalBar = getOptionsHorizontalBar(symbol, title, chartMaxValue);
            dataTable = getDataTable(type, chartLabels.labels, datasetForChart, optionsHorizontalBar);
            thisChart = new Chart(canVas, dataTable);

            // CSS
            let countBars = categoryDiv.length * datasetDiv.length;
            let heightChart = getHeightHorizontalChart(countBars);
            document.getElementById('chart_div_' + j).querySelector('.chart-container').style.height = heightChart + 'px';
        }
        j++;
    }

    /**
     * Build the aria-label text of a chart:
     * grouped by category (x-axis field / pie slice), then the value of each dataset:
     * "Chart type Title in €. Category 1: Dataset A 10 €, Dataset B 20 €. Category 2: ..."
     */
    function buildAriaLabel(title, typeLabel, unitText, labels, datasets, formatter) {
        const parts = [];
        const heading = [typeLabel, title, unitText].filter(Boolean).join(' ');
        if (heading) {
            parts.push(heading);
        }

        const categoryTexts = [];
        labels.forEach((label, k) => {
            const values = [];
            datasets.forEach(dataset => { // forEach skips holes of deleted datasets
                if (!dataset || !Array.isArray(dataset.data)) {
                    return;
                }
                const value = dataset.data[k];
                if (value === undefined || value === null || isNaN(value)) {
                    return;
                }
                values.push((dataset.label ? dataset.label + ' ' : '') + formatter(value));
            });
            if (values.length > 0) {
                categoryTexts.push((label ? label + ': ' : '') + values.join(', '));
            }
        });
        if (categoryTexts.length > 0) {
            parts.push(...categoryTexts);
        }

        return parts.join('. ') + '.';
    }

    /**
     * Find count of datasets
     */
    function getCountDatasets(datasetValueSel)  {

        let datasetIndexes = [];
        for (let n = 0; n < datasetValueSel.length; n++) {
            let id = datasetValueSel[n].getAttribute('id');
            datasetIndexes.push(id.substr(parseInt(id.indexOf('value_dataset_') + 14), parseInt(id.indexOf('_category')) - parseInt(id.indexOf('value_dataset_') + 14)));
        }
        return Math.max.apply(Math, datasetIndexes);
    }

    function datasetHorizontalBarChart(datasetTitle, datasetValue, datasetColor)  {

        return {
            label: datasetTitle,
            data: datasetValue,
            backgroundColor: "#" + datasetColor,
            borderColor: '#000000',
            borderWidth: 1,
            barPercentage: 0.8,
            minBarLength: 25
        }
    }

    function datasetVerticalBarChart(datasetTitle, datasetValue, datasetColor)  {

        return {
            label: datasetTitle,
            data: datasetValue,
            backgroundColor: "#" + datasetColor,
            borderColor: '#000000',
            borderWidth: 1,
            barPercentage: 0.8,
            minBarLength: 25
        }
    }

    function datasetPieChart(datasetTitle, datasetValue, categoriesColors)  {

        return {
            label: datasetTitle,
            data: datasetValue,
            backgroundColor: categoriesColors,
            borderColor: '#000000',
            borderWidth: 1
        }
    }

    function datasetLineChart(datasetTitle, datasetValue, datasetColors)  {

        return {
            label: datasetTitle,
            data: datasetValue,
            backgroundColor: "#" + datasetColors,
            borderColor: "#" + datasetColors,
            borderWidth: 2,
            fill: false,
            tension: 0.0,
        }
    }

    function getDataTable(typ, labels, datasets, options)  {

        return {
            type: typ,
            data: {
                labels: labels,
                datasets: datasets
            },
            options: options
        };
    }

    function getOptionsVerticalBar(formatter, title, maxValue)  {

        return {
            plugins: {
                datalabels: {
                    align: 'start',
                    anchor: 'end',
                    backgroundColor: '#ffffff',
                    borderColor: '#000000',
                    borderRadius: 1,
                    borderWidth: 0.5,
                    color: '#000000',
                    font: {
                        size: 12,
                        weight: 600
                    },
                    offset: 1,
                    padding: 2,
                    clamp: true,
                    clip: true,
                    display: 'auto',
                    formatter: formatter
                }
            },
            scales: {
                yAxes: [{
                    ticks: {
                        beginAtZero: true,
                        suggestedMax: parseInt(maxValue) ? maxValue : 0,
                        callback: function (value, index, values) {
                            return formatNumber(value);
                        }
                    },
                }],
                xAxes: [{
                    ticks: {
                        beginAtZero: true
                    }
                }]
            },
            responsive: true,
            maintainAspectRatio: false,
            legend: {
                display: true,
                labels: {
                    boxWidth: 5,
                    usePointStyle: true,
                    boxHeight: 1
                }
            },
            title: {
                display: true,
                text: title
            },
            tooltip: true,
            tooltips: {
                mode: 'point',
                callbacks: {
                    title: function(tooltipItem, data) {
                        return tooltipItem[0]['label'];
                    },
                    label: function(tooltipItem, data) {
                        return data['datasets'][tooltipItem['datasetIndex']]['label'] + ' ' + parseFloat(data['datasets'][tooltipItem['datasetIndex']]['data'][tooltipItem['index']]).toLocaleString(locale);
                    }
                },
            }
        };
    }

    function getOptionsHorizontalBar(formatter, title, maxValue)  {

        return {
            plugins: {
                datalabels: {
                    align: 'start',
                    anchor: 'end',
                    backgroundColor: '#ffffff',
                    borderColor: '#000000',
                    borderRadius: 1,
                    borderWidth: 0.5,
                    color: '#000000',
                    font: {
                        size: 12,
                        weight: 600
                    },
                    offset: 1,
                    padding: 2,
                    clamp: true,
                    clip: true,
                    display: 'auto',
                    formatter: formatter
                },
            },
            scales: {
                xAxes: [{
                    ticks: {
                        beginAtZero: true,
                        suggestedMax: parseInt(maxValue) ? maxValue : 0,
                        callback: function (value) {
                            return formatNumber(value);
                        }
                    }
                }]
            },
            responsive: true,
            maintainAspectRatio: false,
            legend: {
                display: true,
                labels: {
                    boxWidth: 5,
                    usePointStyle: true,
                    boxHeight: 1
                }
            },
            title: {
                display: true,
                text: title
            },
            tooltip: true,
            tooltips: {
                mode: 'point',
                callbacks: {
                    title: function(tooltipItem, data) {
                        return tooltipItem[0]['label'];
                    },
                    label: function(tooltipItem, data) {
                        return data['datasets'][tooltipItem['datasetIndex']]['label'] + ' ' + parseFloat(data['datasets'][tooltipItem['datasetIndex']]['data'][tooltipItem['index']]).toLocaleString(locale);
                    }
                },
            },
        };
    }

    function getOptionsPie(formatter, title)  {

        return {
            plugins: {
                datalabels: {
                    align: 'end',
                    anchor: 'center',
                    backgroundColor: '#ffffff',
                    borderColor: '#000000',
                    borderRadius: 1,
                    borderWidth: 0.5,
                    color: '#000000',
                    font: {
                        size: 13,
                        weight: 600
                    },
                    padding: 2,
                    display: 'auto',
                    formatter: formatter,
                },
            },
            responsive: true,
            maintainAspectRatio: false,
            legend: {
                display: true,
                labels: {
                    boxWidth: 5,
                    usePointStyle: true,
                    boxHeight: 1
                },
            },
            title: {
                display: true,
                text: title
            },
            tooltips: {
                callbacks: {
                    title: function(tooltipItem, data) {
                        return data['datasets'][tooltipItem[0]['datasetIndex']]['label'];
                    },
                    label: function(tooltipItem, data) {
                        return data['labels'][tooltipItem['index']] + ' ' + parseFloat(data['datasets'][tooltipItem['datasetIndex']]['data'][tooltipItem['index']]).toLocaleString(locale);
                    }
                }
            },
        };
    }

    function getOptionsLine(formatter, title, maxValue)  {

        return {
            plugins: {
                datalabels: {
                    align: 'start',
                    anchor: 'end',
                    backgroundColor: '#ffffff',
                    borderColor: '#000000',
                    borderRadius: 1,
                    borderWidth: 0.5,
                    color: '#000000',
                    font: {
                        size: 12,
                        weight: 600
                    },
                    offset: 1,
                    padding: 2,
                    clamp: false,
                    clip: false,
                    display: 'auto',
                    formatter: formatter
                }
            },
            scales: {
                yAxes: [{
                    ticks: {
                        beginAtZero: true,
                        suggestedMax: parseInt(maxValue) ? maxValue : 0,
                        callback: function (value) {
                            return formatNumber(value);
                        }
                    }
                }]
            },
            responsive: true,
            maintainAspectRatio: false,
            legend: {
                display: true,
                labels:{
                    boxWidth: 5,
                    usePointStyle: true,
                    boxHeight: 1
                }
            },
            title: {
                display: true,
                text: title
            },
            tooltip: true,
            tooltips: {
                callbacks: {
                    title: function(tooltipItem, data) {
                        return tooltipItem[0]['label'];
                    },
                    label: function(tooltipItem, data) {
                        return data['datasets'][tooltipItem['datasetIndex']]['label'] + ' ' + parseFloat(data['datasets'][tooltipItem['datasetIndex']]['data'][tooltipItem['index']]).toLocaleString(locale);
                    }
                },
            },
        };
    }
    function getHeightHorizontalChart(countBars)  {

        let heightChart = 0;
        if(countBars >= 12){
            heightChart = countBars * 45;
        }else if(countBars >= 6){
            heightChart = countBars * 65;
        }else if(countBars >= 2){
            heightChart = countBars * 80;
        }else{
            heightChart = countBars * 150;
        }
        return heightChart;
    }
})();
